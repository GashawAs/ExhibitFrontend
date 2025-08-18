import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Exhibit,
  ChildExhibit,
  ExhibitReturn,
  ExhibitReturnChild,
  getExhibitById,
  updateExhibitStatus,
  addChildReturnExhibit,
  getSumOfChildReturn,
  updateChildExhibitStatus,
} from "../../services/ExhibitReturnService";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  CircularProgress,
  Container,
  FormControlLabel,
  Grid,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Tabs,
  Tab,
} from "@mui/material";
import { getChildExhibitsByExhibitId } from "../../services/ExhibitChildService";
import { ArrowLeft, Save } from "@mui/icons-material";
import notify from "../../components/notification/notify";
import Address from "../setting/Address";

interface LocationState {
  exhibitId: string;
  returnType: string;
}

const ExhibitReturnsPrivate = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;
  const exhibitId = state?.exhibitId || "";
  const returnType = state?.returnType || "";
  const [exhibit, setExhibit] = useState<Exhibit | null>(null);
  const [childExhibits, setChildExhibits] = useState<ChildExhibit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const filteredChildExhibits = childExhibits.filter(
    (child) => child.status !== "Fully Returned"
  );
  const [activeTab, setActiveTab] = useState(0);
  const currentDate = new Date().toISOString().split("T")[0];

  const [parentReturnRegistered, setParentReturnRegistered] = useState(false);
  const [returnId, setReturnId] = useState<string>("");
  const [selectedDeptId, setSelectedDeptId] = useState<string>("");

  const handleAddressSelect = (deptId: string) => {
    setSelectedDeptId(deptId);
    setReturnData((preReturnData) => ({
      ...preReturnData,
      address: deptId,
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setReturnData((prev) => ({ ...prev, [name]: value }));
  };

  const [returnData, setReturnData] = useState<Partial<ExhibitReturn>>({
    exhibitId: exhibitId,
    returndate: "",
    returntype: returnType,
    description: "",
    returnedby: "",
    organizationname: "",
    receivername: "",
    address: "",
    kebele: "",
    deligationno: "",
    witness: "",
    profession: "",
    phoneNo: "",
    isdeligated: false,
  });

  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [returnAmount, setReturnAmount] = useState<number>(0);
  const [maxReturnAmount, setMaxReturnAmount] = useState<number>(0);
  const [childReturns, setChildReturns] = useState<
    Record<string, Partial<ExhibitReturnChild>>
  >({});
  const [processedChildIds, setProcessedChildIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        if (!exhibitId) {
          setError("No exhibit ID provided");
          return;
        }

        const exhibitData = await getExhibitById(exhibitId);
        if (!exhibitData) {
          setError("Exhibit not found");
          return;
        }

        setExhibit(exhibitData);
        const childExhibitData = await getChildExhibitsByExhibitId(
          exhibitData.id
        );
        setChildExhibits(childExhibitData);

        const initialChildReturns: Record<
          string,
          Partial<ExhibitReturnChild>
        > = {};
        childExhibitData.forEach((child: ChildExhibit) => {
          initialChildReturns[child.id] = {
            exhibitChildId: child.id,
            returnAmount: 0,
            description: child.description,
            itemname: child.itemname || "",
            itemModel: child.model || "",
            motorNumber: child.motorNumber || "",
            chassisNumber: child.chassisNumber || "",
            measurement: child.unit,
            recievedamount: child.receivedAmount,
            returnId: "",
          };
        });
        setChildReturns(initialChildReturns);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load exhibit data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [exhibitId]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleReturnDataChange = (
    field: keyof ExhibitReturn,
    value: string | boolean
  ) => {
    setReturnData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleChildSelection = async (childId: string) => {
    if (processedChildIds.includes(childId)) {
      notify.success("This item has already been fully returned");
      return;
    }

    const newSelected = childId === selectedChild ? null : childId;
    setSelectedChild(newSelected);

    if (!newSelected) return;

    const childExhibit = childExhibits.find(
      (child) => child.id === newSelected
    );
    if (childExhibit) {
      try {
        const sum: any = await getSumOfChildReturn(childExhibit.id);
        const remaining = (childExhibit.receivedAmount || 0) - sum;

        if (remaining <= 0) {
          notify.info(
            "This item has already been fully returned in previous transactions"
          );
          setProcessedChildIds((prev) => [...prev, childExhibit.id]);
          setSelectedChild(null);
          return;
        }

        setMaxReturnAmount(remaining);
        const currentReturnAmount =
          childReturns[childExhibit.id]?.returnAmount || 0;
        setReturnAmount(Math.min(currentReturnAmount, remaining));
      } catch (err) {
        notify.error("Failed to fetch return history");
        setMaxReturnAmount(childExhibit.receivedAmount || 0);
      }
    }
  };

  const handleSaveReturnAmount = async () => {
    if (!selectedChild) return;

    const childExhibit = childExhibits.find(
      (child) => child.id === selectedChild
    );
    if (!childExhibit) return;

    try {
      const previousSum = await getSumOfChildReturn(selectedChild);
      const sumOfPreviousReturns = Number(previousSum ?? 0);
      const currentReturn = Number(returnAmount);
      const totalReturnAmount = sumOfPreviousReturns + currentReturn;

      if (totalReturnAmount > childExhibit.receivedAmount) {
        notify.error("Return amount cannot exceed remaining amount.");
        return;
      }

      let newChildStatus = "Partially Returned";
      if (totalReturnAmount === childExhibit.receivedAmount) {
        newChildStatus = "Fully Returned";
      }

     await addChildReturnExhibit(returnId, {
  id: childReturns[selectedChild].exhibitChildId!,
  returnAmount: currentReturn,
  description: childReturns[selectedChild].description,
  model: childReturns[selectedChild].itemModel,
  itemname: childReturns[selectedChild].itemname,
  motorNumber: childReturns[selectedChild].motorNumber,
  chassisNumber: childReturns[selectedChild].chassisNumber,
  unit: childReturns[selectedChild].measurement,
  receivedAmount: childExhibit.receivedAmount,
  catDesc: childExhibit.catDesc,
  childId: selectedChild,
  status: newChildStatus,
  suspectLName: childExhibit.suspectLName, // <-- this was missing
});


      const updatedChildExhibits = childExhibits.map((child) =>
        child.id === selectedChild
          ? { ...child, status: newChildStatus }
          : child
      );

      setChildExhibits(updatedChildExhibits);
      await updateChildExhibitStatus(selectedChild, newChildStatus);

      const allChildrenFullyReturned = updatedChildExhibits.every(
        (child) => child.status === "Fully Returned"
      );
      const newExhibitStatus = allChildrenFullyReturned
        ? "Fully Returned"
        : "Partially Returned";
      await updateExhibitStatus(exhibitId, newExhibitStatus);

      notify.success("Item successfully returned");
      setSelectedChild(null);
    } catch (err) {
      console.error("Error processing child return:", err);
      notify.error("Failed to process return. Please try again.");
    }
  };

  const validateParentReturn = (): boolean => {
    let isValid = true;

    if (
      !returnData.returndate ||
      !returnData.description ||
      !returnData.returnedby ||
      !returnData.receivername
    ) {
      notify.info("Please fill in all required return fields");
      isValid = false;
    }

    if (returnData.isdeligated && !returnData.deligationno) {
      notify.warning(
        "Delegation number is required when is delegated is checked"
      );
      isValid = false;
    }

    return isValid;
  };

  const handleRegisterExhibitReturn = async () => {
    if (!validateParentReturn()) {
      return;
    }

    if (!returnData.exhibitId) {
      notify.warning("Please insert Exhibit ID before registration.");
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("token");
      const response = (await axios.post(
        `http://localhost:9191/adminuser/exhibitReturn/add?exhibitId=${returnData.exhibitId}`,
        returnData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )) as { data: { data: { id: string } } };
      if (
        !response ||
        !response.data ||
        !response.data.data ||
        !response.data.data.id
      ) {
        throw new Error("Failed to create return record");
      }
      const parentReturnResponse = response.data.data;
      setReturnId(parentReturnResponse.id);
      setParentReturnRegistered(true);

      setChildReturns((prev) => {
        const updated = { ...prev };
        Object.keys(updated).forEach((key) => {
          updated[key] = {
            ...updated[key],
            returnId: parentReturnResponse.id,
          };
        });
        return updated;
      });

      notify.info(
        "Return registered successfully. Now you can return individual items."
      );
      setActiveTab(1); // Switch to child returns tab after successful registration
    } catch (err) {
      console.error("Error processing parent return:", err);
      notify.error("Failed to register return. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => navigate("/return");

  useEffect(() => {
    if (
      childExhibits.length > 0 &&
      processedChildIds.length === childExhibits.length
    ) {
      setTimeout(() => navigate("/"), 2000);
    }
  }, [processedChildIds, childExhibits, navigate]);

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            minHeight: "80vh",
            alignItems: "center",
          }}
        >
          <Skeleton variant="text" width={200} height={40} />
          <Skeleton variant="rectangular" width="100%" height={400} />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box
          sx={{ display: "flex", justifyContent: "center", minHeight: "80vh" }}
        >
          <Card sx={{ maxWidth: 500, width: "100%" }}>
            <CardHeader
              title={
                <Typography variant="h6" color="error">
                  Error
                </Typography>
              }
            />
            <CardContent>
              <Typography gutterBottom>{error}</Typography>
              <Button
                variant="outlined"
                onClick={() => navigate("/")}
                startIcon={<ArrowLeft />}
              >
                Return to Exhibit List
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Container>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        padding: 2,
        borderRadius: 5,
      }}
    >
      <Box>
        <Box
          sx={{
            display: "flex",
            gap: 30,
            mb: 1,
          }}
        >
          <Button
            sx={{ bgcolor: "#12314d", color: "#e8cd89" }}
            onClick={handleCancel}
            startIcon={<ArrowLeft />}
          >
            Back
          </Button>
          <Typography variant="h5" align="center" color="#12314d">
            Exhibit Return for Private
          </Typography>
        </Box>

        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{ mb: 2 }}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Return Registration" />
          <Tab label="Items to Return" disabled={!parentReturnRegistered} />
        </Tabs>

        {activeTab === 0 && (
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <Grid container spacing={1}>
                {[
                  {
                    label: "Exhibit ID",
                    value: exhibitId,
                    field: "exhibitId",
                    disabled: true,
                  },
                  {
                    label: "Return Type",
                    value: returnType,
                    field: "returnType",
                    disabled: true,
                  },
                  {
                    label: "Returned By ",
                    value: returnData.returnedby,
                    field: "returnedby",
                  },
                  {
                    label: "Receiver Name ",
                    value: returnData.receivername,
                    field: "receivername",
                  },
                  {
                    label: "Kebele",
                    value: returnData.kebele,
                    field: "kebele",
                  },
                  {
                    label: "Phone Number ",
                    value: returnData.phoneNo,
                    field: "phoneNo",
                  },
                  {
                    label: "Profession",
                    value: returnData.profession,
                    field: "profession",
                  },
                  {
                    label: "Witness Name",
                    value: returnData.witness,
                    field: "witness",
                  },
                  {
                    label: "Description",
                    value: returnData.description,
                    field: "description",
                  },
                ].map((item, index) => (
                  <Grid item xs={12} md={4} key={index}>
                    <TextField
                      label={item.label}
                      value={item.value}
                      onChange={(e) =>
                        handleReturnDataChange(
                          item.field as keyof ExhibitReturn,
                          e.target.value
                        )
                      }
                      disabled={parentReturnRegistered || item.disabled}
                      fullWidth
                      required={item.label.includes("*")}
                    />
                  </Grid>
                ))}

                <Grid item xs={12} md={4}>
                  <TextField
                    label="Return Date"
                    onKeyDown={(e) => e.preventDefault()}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ max: currentDate }}
                    type="date"
                    value={returnData.returndate}
                    onChange={(e) =>
                      handleReturnDataChange("returndate", e.target.value)
                    }
                    disabled={parentReturnRegistered}
                    fullWidth
                    required
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Address"
                    name="address"
                    value={selectedDeptId}
                    onChange={handleInputChange}
                    disabled={parentReturnRegistered}
                  />
                  <Address onAddressChange={handleAddressSelect} />
                </Grid>
                <Grid item xs={12} md={4}>
                  {returnData.isdeligated && (
                    <TextField
                      label="Delegation Number"
                      value={returnData.deligationno}
                      onChange={(e) =>
                        handleReturnDataChange("deligationno", e.target.value)
                      }
                      disabled={parentReturnRegistered}
                      fullWidth
                    />
                  )}
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={returnData.isdeligated}
                        onChange={(e) =>
                          handleReturnDataChange(
                            "isdeligated",
                            e.target.checked
                          )
                        }
                        disabled={parentReturnRegistered}
                      />
                    }
                    label="Is Delegated"
                  />
                </Grid>
                <Grid
                  item
                  xs={12}
                  sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}
                >
                  <Button
                    variant="contained"
                    onClick={handleRegisterExhibitReturn}
                    disabled={isSaving}
                    sx={{
                      color: "#e8cd89",
                      bgcolor: "#12314d",
                    }}
                    startIcon={
                      isSaving ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <Save />
                      )
                    }
                    size="large"
                  >
                    {isSaving ? "Processing..." : "Register Return"}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {activeTab === 1 && (
          <Card>
            <CardHeader
              title={
                <Typography variant="h6" color="#12314d">
                  Items to Return
                </Typography>
              }
              subheader={
                <Typography color="success.main" variant="body2">
                  Using Return ID: {returnId}
                </Typography>
              }
            />
            <CardContent>
              <TableContainer>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow>
                      {[
                        "Child ID",
                        "Description",
                        "Types Of Exhibit",
                        "Item Name",
                        "Model",
                        "Motor No",
                        "Chassis No",
                        "Original Qty",
                        "Status",
                        "Action",
                      ].map((header, index) => (
                        <TableCell key={index}>{header}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredChildExhibits.map((child) => (
                      <TableRow
                        key={child.id}
                        hover
                        selected={selectedChild === child.id}
                        sx={{
                          "&.Mui-selected": { bgcolor: "primary.light" },
                          "&.Mui-selected:hover": { bgcolor: "primary.light" },
                        }}
                      >
                        <TableCell>{child.id}</TableCell>
                        <TableCell>{child.description}</TableCell>
                        <TableCell>{child.catDesc}</TableCell>
                        <TableCell>{child.itemname}</TableCell>
                        <TableCell>{child.model || "-"}</TableCell>
                        <TableCell>{child.motorNumber || "-"}</TableCell>
                        <TableCell>{child.chassisNumber || "-"}</TableCell>
                        <TableCell>
                          {child.receivedAmount} {child.unit}
                        </TableCell>
                        <TableCell>{child.status}</TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            onClick={() => handleChildSelection(child.id)}
                            sx={{
                              color: "#e8cd89",
                              bgcolor: "#12314d",
                            }}
                            variant={
                              selectedChild === child.id
                                ? "contained"
                                : "outlined"
                            }
                          >
                            {selectedChild === child.id ? "Selected" : "Return"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {selectedChild && (
                <Box
                  sx={{
                    mt: 2,
                    p: 2,
                    bgcolor: "background.paper",
                    borderRadius: 1,
                    boxShadow: 1,
                  }}
                >
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                      <TextField
                        label={`Return Amount (Max: ${maxReturnAmount})`}
                        type="number"
                        value={returnAmount}
                        onChange={(e) =>
                          setReturnAmount(Number(e.target.value))
                        }
                        fullWidth
                        InputProps={{
                          inputProps: {
                            min: 1,
                            max: maxReturnAmount,
                          },
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={handleSaveReturnAmount}
                        disabled={isSaving}
                        sx={{
                          color: "#e8cd89",
                          bgcolor: "#12314d",
                        }}
                        startIcon={
                          isSaving ? (
                            <CircularProgress size={20} color="inherit" />
                          ) : (
                            <Save />
                          )
                        }
                        size="large"
                      >
                        {isSaving ? "Processing..." : "Save Return Amount"}
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
};

export default ExhibitReturnsPrivate;
