import axios from "axios";
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Typography,
  Box,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  Alert,
} from "@mui/material";
import {
  Add,
  Save,
  Cancel,
  InfoOutlined,
  ArrowBack,
} from "@mui/icons-material";
import { toast } from "sonner";
import {
  ChildExhibit,
  Exhibits,
} from "../../services/ExhibitServices";
import { CategoryModel } from "../../services/CategoryService";
import { getExhibitByRequestId } from "../../services/RequestServices";
// import { getExhibitByRequestId } from "../../services/RequestServices";
// import { getChildExhibitsByExhibitId } from "../../services/ExhibitChildService";
interface LocationState {
  requestId: string;
  dailyRef: string;
  exhibit: Exhibits | null;
  isExhibitDisabled: boolean;
  allowAddChilds: boolean;
}
const Exhibit: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;
  const [exhibitData, setExhibitData] = useState<Exhibits>({
    id: state?.exhibit?.id || "",
    investigatorName: state?.exhibit?.investigatorName || "",
    receiptNo: state?.exhibit?.receiptNo || "",
    description: state?.exhibit?.description || "",
    suspectName: state?.exhibit?.suspectName || "",
    receiverName: state?.exhibit?.receiverName || "",
    exhibitDate:state?.exhibit?.exhibitDate || "",
    registrationNumber: state?.exhibit?.registrationNumber || "",
    catDesc: state?.exhibit?.catDesc || "",
    requestId: state?.requestId || "",
  });

  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [childExhibits, setChildExhibits] = useState<ChildExhibit[]>([]);

  const [newChildExhibit, setNewChildExhibit] = useState<ChildExhibit>({
    id: "",
    exhibitId:exhibitData?.id,
    description: "",
    model: "",
    unit: "",
    motorNumber: "",
    chassisNumber: "",
    receivedAmount: 0,
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingChildren, setIsFetchingChildren] = useState(false);
  const [isExhibitRegistered, setIsExhibitRegistered] = useState(
    !!state?.isExhibitDisabled || !!state?.exhibit?.id
  );
  useEffect(() => {
   
    const fetchExhibitData = async () => {
      try {
        const exhibit = await getExhibitByRequestId(exhibitData.requestId); // Fetch exhibit data
    
        if (!exhibit) {
          console.error("No exhibit data found.");
          return;
        }   
        setExhibitData({
          id: exhibitData.id || "",
          investigatorName: exhibitData.investigatorName || "",
          receiptNo: exhibitData.receiptNo || "",
          description: exhibitData.description || "",
          suspectName: exhibitData.suspectName || "",
          receiverName: exhibitData.receiverName || "",
          exhibitDate: exhibitData.exhibitDate || "",
          registrationNumber: exhibitData.registrationNumber || "",
          catDesc: exhibitData.catDesc || "",
          requestId: exhibitData.requestId || "",
          // exhibitChilds:childExhibits || "",
        });
    
        setNewChildExhibit((prev) => ({ ...prev, exhibitId: exhibitData.id || ""})); // Set exhibitId

    
      } catch (error) {
        console.error("Error fetching exhibit data:", error);
      }
    };
    
    // Fetchchildexhibits if we have an existing exhibit
    const fetchChildExhibits = async () => {
      if (state?.exhibit?.id) {
        setIsFetchingChildren(true);
        try {
          const data :any= await getChildExhibitsByExhibitId(state.exhibit.id);
          setChildExhibits(data.data);
        } catch (error) {
          toast.error('Failed to fetch child exhibits');
        } finally {
          setIsFetchingChildren(false);
        }
      }
    };
   
    fetchChildExhibits();
    
    const fetchCategories = async () => {
      try {
        const response :any= await axios.get(
          "http://localhost:9191/category/all"
        );
        setCategories(response.data.data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchExhibitData();
    fetchCategories();
  }, [state.requestId]);

  const handleExhibitChange = (field: keyof Exhibits, value: string) => {
    setExhibitData({
      ...exhibitData,
      [field]: value,
    });
  };

  const handleChildExhibitChange = (field: keyof ChildExhibit, value: string) => {
    setNewChildExhibit({
      ...newChildExhibit,
      [field]: value,
    });
  };

  const handleRegisterExhibit = async () => {
    try {
      // Register the exhibit
      const result = await axios.post(
        `http://localhost:9191/exhibits/add?catDesc=${exhibitData.catDesc}`,
        exhibitData,
        { headers: { "Content-Type": "application/json" } }
      );
  console.log("Backend response:", result.data);
      // const newExhibitId = result.data?.id;
      const newExhibitId = result.data?.data?.id;
      console.log("Exhibit registered with ID:", newExhibitId);
  
      // Update exhibit data with the new ID
      setExhibitData((prev) => ({ ...prev, id: newExhibitId }));
  
      // Prepare for child exhibit registration
      setNewChildExhibit((prev) => ({
        ...prev,
        exhibitId: newExhibitId,
      }));
  
      setIsExhibitRegistered(true);
      toast.success("Exhibit registered successfully. You can now register child exhibits.");
  
      // Update request status to "Pending"
      await axios.put(
        `http://localhost:9191/requestExhibit/${exhibitData.requestId}/status`,
        null,
        {
          params: { newStatus: "Pending" },
          headers: { "Content-Type": "application/json" },
        }
      );
      console.log("Updated status to Pending for request ID:", exhibitData.requestId);
    } catch (error) {
      console.error("Failed to register exhibit:", error);
      toast.error("Failed to register exhibit");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveChildExhibit = async () => {
    if (!newChildExhibit.exhibitId) {
      console.log("No exhibit ID found for child exhibit.", newChildExhibit);
      toast.error("Parent exhibit must be registered first.");
      return;
    }
  
    setIsSaving(true);
    try {
      const response = await axios.post(
        `http://localhost:9191/exhibitChild/add?exhibitId=${newChildExhibit.exhibitId}`,
        newChildExhibit,
        { headers: { "Content-Type": "application/json" } }
      );
  
      setChildExhibits((prev) => [...prev, response.data.data]);
  
      // Reset child exhibit form
      setNewChildExhibit((prev) => ({
        ...prev,
        id: "",
        exhibitId:newChildExhibit.exhibitId,
        description: "",
        model: "",
        unit: "",
        motorNumber: "",
        chassisNumber: "",
        receivedAmount: 0,
      }));
  
      setIsDialogOpen(false);
      toast.success("Child Exhibit Registered Successfully");
  
      // Update request status to "Accepted"
      await axios.put(
        `http://localhost:9191/requestExhibit/${exhibitData.requestId}/status`,
        null,
        {
          params: { newStatus: "Accepted" },
          headers: { "Content-Type": "application/json" },
        }
      );
      console.log("Updated status to Accepted for request ID:", exhibitData.requestId);
    } catch (error) {
      console.error("Error saving child exhibit:", error);
      toast.error("Error registering child exhibit");
    } finally {
      setIsSaving(false);
    }
  };
  
 
  const handleBackToRequests = () => {
    if (isExhibitRegistered && childExhibits.length === 0) {
      const confirm = window.confirm(
        "You haven't registered any child exhibits. Are you sure you want to go back?"
      );
      if (!confirm) return;
    }
    navigate("/exhibit");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#f5f5f5",
      }}
    >

      <Container maxWidth="lg" sx={{ py: 4, flexGrow: 1 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Button
            startIcon={<ArrowBack />}
            onClick={handleBackToRequests}
            variant="outlined"
          >
            Back to Requests
          </Button>
        </Box>

        <Card elevation={3} sx={{ mb: 4 }}>
          <CardHeader
            title="Exhibit Registration"
            subheader={
              isExhibitRegistered
                ? "This exhibit is already registered. You can only add child exhibits."
                : "Register a new exhibit and add child exhibits."
            }
            sx={{
              borderBottom: "1px solid #e0e0e0",
              "& .MuiCardHeader-title": { fontSize: "1.5rem", fontWeight: 600 },
            }}
          />

          {isExhibitRegistered && (
            <Box sx={{ mx: 3, mt: 2 }}>
              <Alert severity="info" icon={<InfoOutlined />}>
                <Typography variant="body2">
                  This exhibit is registered. All exhibit fields are disabled.
                  Please add child exhibits before leaving this page.
                </Typography>
              </Alert>
            </Box>
          )}

          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Request ID"
                  value={exhibitData.requestId}
                  disabled
                  variant="outlined"
                  sx={{ bgcolor: "#f5f5f5" }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Daily Ref"
                  value={state?.dailyRef || ""}
                  disabled
                  variant="outlined"
                  sx={{ bgcolor: "#f5f5f5" }}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Exhibit Registration Number"
                  value={exhibitData.registrationNumber}
                  onChange={(e) =>
                    handleExhibitChange(
                      "registrationNumber",
                      e.target.value
                    )
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Investigator Name"
                  value={exhibitData.investigatorName}
                  onChange={(e) =>
                    handleExhibitChange("investigatorName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Receipt Number"
                  value={exhibitData.receiptNo}
                  onChange={(e) =>
                    handleExhibitChange("receiptNo", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Suspect Name"
                  value={exhibitData.suspectName}
                  onChange={(e) =>
                    handleExhibitChange("suspectName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Description"
                  value={exhibitData.description}
                  onChange={(e) =>
                    handleExhibitChange("description", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Receiver Name"
                  value={exhibitData.receiverName}
                  onChange={(e) =>
                    handleExhibitChange("receiverName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Exhibit Date"
                  // format="yyyy-mm-dd"
                  type="date"
                  value={exhibitData.exhibitDate}
                  onChange={(e) =>
                    handleExhibitChange("exhibitDate", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  InputLabelProps={{ shrink: true }}
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                />
              </Grid>
             
              <Grid item xs={12} md={4}>
                <FormControl
                  fullWidth
                  disabled={isExhibitRegistered}
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                >
                  <InputLabel htmlFor="category-select">Category</InputLabel>
                  <Select
                    value={exhibitData.catDesc} // Assuming catDesc is the selected value
                    onChange={(e) =>
                      handleExhibitChange("catDesc", e.target.value as string)
                    }
                    label="Category"
                    id="category-select"
                  >
                    {categories.map((category, index) => (
                      <MenuItem key={index} value={category.description}>
                        {category.description}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {!isExhibitRegistered && (
              <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
                <Button
                  onClick={handleRegisterExhibit}
                  disabled={isLoading}
                  variant="contained"
                  color="primary"
                  sx={{
                    "&:hover": { transform: "scale(1.02)" },
                    transition: "transform 0.2s",
                  }}
                >
                  {isLoading ? "Registering..." : "Register Exhibit"}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        <Card elevation={3}>
          <CardHeader
            title="Child Exhibits"
            subheader="Items related to the main exhibit"
            action={
              <Button
                variant="contained"
                color="primary"
                startIcon={<Add />}
                onClick={() => setIsDialogOpen(true)}
                // disabled={!exhibitData.id}
                disabled={!isExhibitRegistered}
                sx={{
                  "&:hover": { transform: "scale(1.02)" },
                  transition: "transform 0.2s",
                }}
              >
                Add Child Exhibit
              </Button>
            }
            sx={{
              borderBottom: "1px solid #e0e0e0",
              "& .MuiCardHeader-title": { fontSize: "1.5rem", fontWeight: 600 },
            }}
          />

          <CardContent sx={{ p: 3 }}>
            {isFetchingChildren ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  py: 4,
                }}
              >
                <CircularProgress size={30} sx={{ mr: 2 }} />
                <Typography>Loading child exhibits...</Typography>
              </Box>
            ) : childExhibits.length > 0 ? (
              <TableContainer component={Paper} variant="outlined">
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#f5f5f5" }}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Description
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Model</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Unit</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Received Amount
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Motor Number
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Chassis Number
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {childExhibits.map((child, index) => (
                      <TableRow
                        key={child.id || index}
                        sx={{
                          "&:hover": { bgcolor: "#f9f9f9" },
                          transition: "background-color 0.2s",
                        }}
                      >
                        <TableCell sx={{ fontWeight: 500 }}>
                          {child.description}
                        </TableCell>
                        <TableCell>{child.model}</TableCell>
                        <TableCell>{child.unit}</TableCell>
                        <TableCell>{child.receivedAmount}</TableCell>
                        <TableCell>{child.motorNumber}</TableCell>
                        <TableCell>{child.chassisNumber}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                <Typography>
                  {exhibitData.id
                    ? "No child exhibits registered yet."
                    : "Register the main exhibit first to add child exhibits."}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Container>

      {/* Add Child Exhibit Dialog */}
      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add New Child Exhibit</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
          <Grid item xs={12}>
              <TextField
                fullWidth
                label="Exhibit Id"
                value={newChildExhibit.exhibitId}
                onChange={(e) =>
                  handleChildExhibitChange("exhibitId", e.target.value)
                }
                variant="outlined"
                margin="normal"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={newChildExhibit.description}
                onChange={(e) =>
                  handleChildExhibitChange("description", e.target.value)
                }
                variant="outlined"
                margin="normal"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Model"
                value={newChildExhibit.model}
                onChange={(e) =>
                  handleChildExhibitChange("model", e.target.value)
                }
                variant="outlined"
                margin="normal"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Unit"
                value={newChildExhibit.unit}
                onChange={(e) =>
                  handleChildExhibitChange("unit", e.target.value)
                }
                variant="outlined"
                margin="normal"
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Received Amount"
                type="number"
                value={newChildExhibit.receivedAmount}
                onChange={(e) =>
                  handleChildExhibitChange(
                    "receivedAmount",(e.target.value)
                  )
                }
                variant="outlined"
                margin="normal"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Motor Number"
                value={newChildExhibit.motorNumber}
                onChange={(e) =>
                  handleChildExhibitChange("motorNumber", e.target.value)
                }
                variant="outlined"
                margin="normal"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Chassis Number"
                value={newChildExhibit.chassisNumber}
                onChange={(e) =>
                  handleChildExhibitChange("chassisNumber", e.target.value)
                }
                variant="outlined"
                margin="normal"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setIsDialogOpen(false)}
            color="inherit"
            startIcon={<Cancel />}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveChildExhibit}
            color="primary"
            variant="contained"
            disabled={isSaving}
            startIcon={<Save />}
          >
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Exhibit;