
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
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
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Modal,
  Tabs,
  Tab,
} from "@mui/material";
import {
  Add,
  Save,
  Cancel,
  InfoOutlined,
  StopCircleTwoTone,
  ArrowLeft,
} from "@mui/icons-material";
import { ChildExhibit, Exhibits } from "../../services/ExhibitServices";
import { getExhibitByRequestId } from "../../services/RequestServices";
import { CategoryModel } from "../../services/CategoryService";
import notify from "../../components/notification/notify";

interface LocationState {
  requestId: string;
  dailyRef: string;
  exhibit: Exhibits;
  isExhibitDisabled: boolean;
  allowAddChilds: boolean;
}

// Helper function to validate names (Amharic and English letters)
const isValidName = (name: string): boolean => {
  // Allows Amharic and English letters, spaces, and apostrophes
  const regex = /^[\u1200-\u137F\s'a-zA-Z]+$/;
  return regex.test(name);
};

const Exhibit: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;
  const [activeTab, setActiveTab] = useState(0);
  const [exhibitData, setExhibitData] = useState<Exhibits>({
    id: state.exhibit.id,
    investigatorFName: state.exhibit.investigatorFName,
    investigatorMName: state.exhibit.investigatorMName,
    investigatorLName: state.exhibit.investigatorLName,
    receiptNo: state.exhibit.receiptNo,
    description: state.exhibit.description,
    receiverFName: state.exhibit.receiverFName,
    receiverMName: state.exhibit.receiverMName,
    receiverLName: state.exhibit.receiverLName,
    exhibitDate: state.exhibit.exhibitDate,
    registrationNumber: state.exhibit.registrationNumber,
    requestId: state.requestId,
    status: state.exhibit.status,
  });

  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [childExhibits, setChildExhibits] = useState<ChildExhibit[]>([]);
  const [newChildExhibit, setNewChildExhibit] = useState<ChildExhibit>({
    id: "",
    exhibitId: exhibitData.id,
    suspectFName: "",
    suspectMName: "",
    suspectLName: "",
    itemname: "",
    description: "",
    catDesc: "",
    model: "",
    unit: "",
    motorNumber: "",
    chassisNumber: "",
    receivedAmount: 0,
    status: "",
  });

  const [itemNameChoices, setItemNameChoices] = useState<string[]>([]);
  const [validationErrors, setValidationErrors] = useState({
    investigatorFName: false,
    investigatorMName: false,
    investigatorLName: false,
    receiverFName: false,
    receiverMName: false,
    receiverLName: false,
    suspectFName: false,
    suspectMName: false,
    suspectLName: false,
    receivedAmount: false,
  });

  const measurementUnits = {
    length: [
      { label: "Meter (m)", value: "m", fullUnit: "Meters" },
      { label: "Centimeter (cm)", value: "cm", fullUnit: "Centimeters" },
      { label: "Millimeter (mm)", value: "mm", fullUnit: "Millimeters" },
      { label: "Kilometer (km)", value: "km", fullUnit: "Kilometers" },
    ],
    volume: [
      { label: "Liter (L)", value: "L", fullUnit: "Liters" },
      { label: "Milliliter (mL)", value: "ml", fullUnit: "Milliliters" },
      { label: "Centiliter (cL)", value: "cL", fullUnit: "Centiliters" },
    ],
    mass: [
      { label: "Kilogram (kg)", value: "kg", fullUnit: "Kilograms" },
      { label: "Gram (g)", value: "g", fullUnit: "Grams" },
      { label: "Milligram (mg)", value: "mg", fullUnit: "Milligrams" },
    ],
    currency: [
      { label: "Euro (€)", value: "euro", fullUnit: "Euros" },
      { label: "Dollar ($)", value: "dollar", fullUnit: "Dollars" },
      { label: "Pound (£)", value: "pound", fullUnit: "Pounds" },
      { label: "Ureal", value: "ureal", fullUnit: "Ureals" },
      { label: "Birr", value: "birr", fullUnit: "Birrs" },
    ],
    piece: [{ label: "Piece (pcs)", value: "pcs", fullUnit: "Pieces" }],
  };

  const [unitOptions, setUnitOptions] = useState(
    Object.values(measurementUnits).flat()
  );
  const currentDate = new Date().toISOString().split("T")[0];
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
        const exhibit = await getExhibitByRequestId(exhibitData.requestId);
        if (!exhibit) {
          console.error("No exhibit data found.");
          notify.error("No exhibit data found.");
          return;
        }
        setExhibitData({
          id: exhibitData.id,
          investigatorFName: state.exhibit.investigatorFName,
          investigatorMName: state.exhibit.investigatorMName,
          investigatorLName: state.exhibit.investigatorLName,
          receiptNo: state.exhibit.receiptNo,
          description: state.exhibit.description,
          receiverFName: state.exhibit.receiverFName,
          receiverMName: state.exhibit.receiverMName,
          receiverLName: state.exhibit.receiverLName,
          exhibitDate: state.exhibit.exhibitDate,
          registrationNumber: state.exhibit.registrationNumber,
          requestId: exhibitData.requestId,
          status: state.exhibit.status,
        });
        setNewChildExhibit((prev) => ({
          ...prev,
          exhibitId: exhibitData.id,
        }));
      } catch (error) {
        console.error("Error fetching exhibit data:", error);
        notify.error("Error fetching exhibit data");
      }
    };

    const fetchChildExhibits = async () => {
      if (!exhibitData.id) return;
      setIsFetchingChildren(true);
      try {
        const token = localStorage.getItem("token");
        const response: any = await axios.get<ChildExhibit[]>(
          `http://localhost:9191/adminuser/exhibitChild/${exhibitData.id}/byexhibit`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setChildExhibits(response.data.data || []);
      } catch (err: any) {
        console.error(
          err.response?.data?.message || "Error fetching exhibit children"
        );
        notify.error("Error fetching exhibit children");
      } finally {
        setIsFetchingChildren(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem("token");
        const response: any = await axios.get(
          "http://localhost:9191/adminuser/category/all",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setCategories(response.data.data);
      } catch (error) {
        console.error("Error fetching categories:", error);
        notify.error("Error fetching categories:");
      }
    };

    fetchExhibitData();
    fetchChildExhibits();
    fetchCategories();
  }, [state.requestId, exhibitData.id]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleExhibitChange = (field: keyof Exhibits, value: string) => {
    // Name validation for investigator and receiver fields
    if (
      field.includes("FName") ||
      field.includes("MName") ||
      field.includes("LName")
    ) {
      setValidationErrors((prev) => ({
        ...prev,
        [field]: value !== "" && !isValidName(value),
      }));
    }

    setExhibitData({
      ...exhibitData,
      [field]: value,
    });
  };

  const handleChildExhibitChange = (
    field: keyof ChildExhibit,
    value: string
  ) => {
    // Name validation for suspect fields
    if (
      field.includes("suspectFName") ||
      field.includes("suspectMName") ||
      field.includes("suspectLName")
    ) {
      setValidationErrors((prev) => ({
        ...prev,
        [field]: value !== "" && !isValidName(value),
      }));
    }

    // Received amount validation
    if (field === "receivedAmount") {
      const numValue = Number(value);
      const isValid = !isNaN(numValue) && numValue >= 0;
      
      setValidationErrors((prev) => ({
        ...prev,
        receivedAmount: !isValid,
      }));
    }

    setNewChildExhibit((prev) => ({
      ...prev,
      [field]: field === "receivedAmount" ? Number(value) : value,
    }));

    if (field === "catDesc") {
      const selectedCategory = categories.find(
        (cat) => cat.description === value
      );
      if (!selectedCategory) {
        notify.error("Selected category not found");
        return;
      }
      axios
        .get(`http://localhost:9191/adminuser/item/${selectedCategory.id}`, {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        })
        .then((response: any) => {
          const items = response.data.data || [];
          setItemNameChoices(items);
        })
        .catch((error) => {
          console.error("Error fetching items:", error);
          notify.error("Failed to load items for this category");
          setItemNameChoices([]);
        });

      let newUnitOptions = [];
      switch (value) {
        case "Drug":
        case "Wild Animal":
          newUnitOptions = measurementUnits.mass;
          break;
        case "Weapon":
        case "Vehicle":
          newUnitOptions = measurementUnits.piece;
          break;
        case "Money":
          newUnitOptions = measurementUnits.currency;
          break;
        case "Other Exhibits":
          newUnitOptions = [
            ...measurementUnits.mass,
            ...measurementUnits.length,
            ...measurementUnits.volume,
          ];
          break;
        default:
          newUnitOptions = unitOptions;
      }
      setUnitOptions(newUnitOptions);
      setNewChildExhibit((prev) => ({ ...prev, itemname: "" }));
    }
  };

  const handleRegisterExhibit = async () => {
    const missingFields = [];

    if (!exhibitData.investigatorFName) {
      missingFields.push("Investigator First Name");
    }

    if (!exhibitData.investigatorLName) {
      missingFields.push("Investigator Last Name");
    }

    if (!exhibitData.receiptNo) {
      missingFields.push("Receipt Number");
    }

    if (!exhibitData.description) {
      missingFields.push("Description");
    }

    if (!exhibitData.receiverFName) {
      missingFields.push("Receiver First Name");
    }

    if (!exhibitData.receiverLName) {
      missingFields.push("Receiver Last Name");
    }

    if (!exhibitData.exhibitDate) {
      missingFields.push("Exhibit Date");
    }

    if (!exhibitData.registrationNumber) {
      missingFields.push("Registration Number");
    }

    if (!exhibitData.requestId) {
      missingFields.push("Request ID");
    }

    // Check for validation errors
    const hasValidationErrors = Object.values(validationErrors).some(
      (error) => error
    );
    
    if (hasValidationErrors) {
      notify.error("Please fix the validation errors before submitting.");
      return;
    }

    if (missingFields.length > 0) {
      notify.error(
        `Please fill in the following required fields: ${missingFields.join(
          ", "
        )}.`
      );
      return;
    }

    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");
      if (role !== "ADMIN") {
        notify.error("You are not authorized to perform this action");
      }

      const result: any = await axios.post(
        `http://localhost:9191/adminuser/exhibits/add`,
        exhibitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const newExhibitId = result.data?.data?.id;
      setExhibitData((prev) => ({ ...prev, id: newExhibitId }));
      setNewChildExhibit((prev) => ({
        ...prev,
        exhibitId: newExhibitId,
      }));
      setIsExhibitRegistered(true);
      notify.success(
        "Exhibit registered successfully. You can now register child exhibits."
      );
      await axios.put(
        `http://localhost:9191/adminuser/requestExhibit/${exhibitData.requestId}/status`,
        null,
        {
          params: { newStatus: "Pending" },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setActiveTab(1); // Switch to child exhibits tab after successful registration
    } catch (error) {
      console.error("Failed to register exhibit:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveChildExhibit = async () => {
    const missingFields = [];

    if (!newChildExhibit.suspectFName) {
      missingFields.push("First Name");
    }

    if (!newChildExhibit.suspectLName) {
      missingFields.push("Last Name");
    }

    if (!newChildExhibit.description) {
      missingFields.push("Description");
    }

    if (!newChildExhibit.catDesc) {
      missingFields.push("Types of Exhibit");
    }

    if (!newChildExhibit.unit) {
      missingFields.push("Unit");
    }

    if (!newChildExhibit.receivedAmount) {
      missingFields.push("Received Amount");
    }

    // Check for validation errors
    const hasValidationErrors = Object.values(validationErrors).some(
      (error) => error
    );
    
    if (hasValidationErrors) {
      notify.error("Please fix the validation errors before submitting.");
      return;
    }

    if (missingFields.length > 0) {
      notify.error(
        `Please fill in the required fields: ${missingFields.join(", ")}.`
      );
      return;
    }
    
    if (!newChildExhibit.exhibitId) {
      notify.error("Parent exhibit must be registered first.");
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("token");
      const response: any = await axios.post(
        `http://localhost:9191/adminuser/exhibitChild/add?exhibitId=${newChildExhibit.exhibitId}`,
        newChildExhibit,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setChildExhibits((prev) => [...prev, response.data.data]);
      setNewChildExhibit((prev) => ({
        ...prev,
        id: "",
        exhibitId: newChildExhibit.exhibitId,
        suspectFName: "",
        suspectMName: "",
        suspectLName: "",
        description: "",
        itemname: "",
        catDesc: "",
        model: "",
        unit: "",
        status: "",
        motorNumber: "",
        chassisNumber: "",
        receivedAmount: 0,
      }));
      setIsDialogOpen(false);
      notify.success("Child Exhibit Registered Successfully");
      await axios.put(
        `http://localhost:9191/adminuser/exhibits/${exhibitData.id}/status`,
        null,
        {
          params: { newStatus: "Active" },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (error) {
      console.error("Error saving child exhibit:", error);
      notify.error("Error saving child exhibit");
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
    navigate(-1);
  };

  const handleFinish = async () => {
    if (isExhibitRegistered && childExhibits.length > 0) {
      navigate("/exhibit");
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:9191/adminuser/requestExhibit/${exhibitData.requestId}/status`,
        null,
        {
          params: { newStatus: "Accepted" },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } else {
      notify.error(
        "Please ensure the exhibit is registered and child exhibits are added before finishing."
      );
    }
  };

  const modalStyle = {
    position: "absolute" as "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "80%",
    maxWidth: 1200,
    bgcolor: "background.paper",
    boxShadow: 24,
    p: 4,
    borderRadius: 5,
    maxHeight: "90vh",
    overflowY: "auto",
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        padding: 2,
        borderRadius: 5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          gap: 30,
          mb: 1,
        }}
      >
        <Button
          startIcon={<ArrowLeft />}
          onClick={handleBackToRequests}
          sx={{ bgcolor: "#12314d", color: "#e8cd89" }}
        >
          Back
        </Button>
        <Typography variant="h5" align="center" color="#12314d">
          <strong> Exhibit Registration</strong>
        </Typography>
      </Box>

      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        sx={{ mb: 2 }}
        indicatorColor="primary"
        textColor="primary"
      >
        <Tab label="Parent Registration" />
        <Tab label="Child Exhibits" disabled={!isExhibitRegistered} />
      </Tabs>

      {activeTab === 0 && (
        <Card elevation={3} sx={{ mb: 1 }}>
          {isExhibitRegistered && (
            <Box sx={{ mx: 2, mt: 2 }}>
              <Alert severity="info" icon={<InfoOutlined />}>
                <Typography variant="body2">
                  This exhibit is registered. Add child exhibits please!
                </Typography>
              </Alert>
            </Box>
          )}

          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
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
                  required
                  label="Exhibit Registration Number"
                  value={exhibitData.registrationNumber}
                  onChange={(e) =>
                    handleExhibitChange("registrationNumber", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  required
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
                  required
                  label="Investigator First Name"
                  value={exhibitData.investigatorFName}
                  onChange={(e) =>
                    handleExhibitChange("investigatorFName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  error={validationErrors.investigatorFName}
                  helperText={
                    validationErrors.investigatorFName &&
                    "Only Amharic and English letters allowed"
                  }
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Investigator Middle Name"
                  value={exhibitData.investigatorMName}
                  onChange={(e) =>
                    handleExhibitChange("investigatorMName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  error={validationErrors.investigatorMName}
                  helperText={
                    validationErrors.investigatorMName &&
                    "Only Amharic and English letters allowed"
                  }
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  label="Investigator Last Name"
                  value={exhibitData.investigatorLName}
                  onChange={(e) =>
                    handleExhibitChange("investigatorLName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  error={validationErrors.investigatorLName}
                  helperText={
                    validationErrors.investigatorLName &&
                    "Only Amharic and English letters allowed"
                  }
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  label="Receiver First Name"
                  value={exhibitData.receiverFName}
                  onChange={(e) =>
                    handleExhibitChange("receiverFName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  error={validationErrors.receiverFName}
                  helperText={
                    validationErrors.receiverFName &&
                    "Only Amharic and English letters allowed"
                  }
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Receiver Middle Name"
                  value={exhibitData.receiverMName}
                  onChange={(e) =>
                    handleExhibitChange("receiverMName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  error={validationErrors.receiverMName}
                  helperText={
                    validationErrors.receiverMName &&
                    "Only Amharic and English letters allowed"
                  }
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  label="Receiver Last Name"
                  value={exhibitData.receiverLName}
                  onChange={(e) =>
                    handleExhibitChange("receiverLName", e.target.value)
                  }
                  disabled={isExhibitRegistered}
                  variant="outlined"
                  error={validationErrors.receiverLName}
                  helperText={
                    validationErrors.receiverLName &&
                    "Only Amharic and English letters allowed"
                  }
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  required
                  label="Exhibit Date"
                  type="date"
                  inputProps={{ max: currentDate }}
                  onKeyDown={(e) => e.preventDefault()}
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
              <Grid item xs={12} md={6} maxHeight={1}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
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
            </Grid>

            {!isExhibitRegistered && (
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
                <Button
                  onClick={handleRegisterExhibit}
                  disabled={isLoading}
                  variant="contained"
                  startIcon={<Save />}
                  sx={{
                    bgcolor: "#12314d",
                    color: "#e8cd89",
                    "&:hover": { transform: "scale(1.02)" },
                    transition: "transform 0.2s",
                  }}
                >
                  {isLoading ? "Saving..." : "Save Exhibit"}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 1 && (
        <Card elevation={3} sx={{ color: "#12314d" }}>
          <CardHeader
            title="Exhibit Detail"
            action={
              <Button
                variant="contained"
                color="primary"
                startIcon={<Add />}
                onClick={() => setIsDialogOpen(true)}
                disabled={!isExhibitRegistered}
                sx={{
                  bgcolor: "#12314d",
                  color: "#e8cd89",
                  "&:hover": { transform: "scale(1.02)" },
                  transition: "transform 0.2s",
                }}
              >
                Add Exhibit Detail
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
                      <TableCell sx={{ fontWeight: 600 }}>Id</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Suspect Full Name
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Item Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Description
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Exhibit Type
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Model</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Received Amount
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Unit</TableCell>
                      {newChildExhibit.catDesc === "Vehicle" && (
                        <>
                          <TableCell sx={{ fontWeight: 600 }}>
                            Motor Number
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            Chassis Number
                          </TableCell>
                        </>
                      )}
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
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
                        <TableCell>{child.id}</TableCell>
                        <TableCell>
                          {child.suspectFName ? child.suspectFName + " " : ""}
                          {child.suspectMName ? child.suspectMName + " " : ""}
                          {child.suspectLName}{" "}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>
                          {child.itemname}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>
                          {child.description}
                        </TableCell>
                        <TableCell>{child.catDesc}</TableCell>
                        <TableCell>{child.model}</TableCell>
                        <TableCell>{child.receivedAmount}</TableCell>
                        <TableCell>{child.unit}</TableCell>

                        {newChildExhibit.catDesc === "Vehicle" && (
                          <>
                            <TableCell>{child.motorNumber}</TableCell>
                            <TableCell>{child.chassisNumber}</TableCell>
                          </>
                        )}

                        <TableCell>{child.status}</TableCell>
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
            <Button
              onClick={handleFinish}
              variant="contained"
              disabled={!isExhibitRegistered || childExhibits.length === 0}
              sx={{
                bgcolor: "#12314d",
                color: "#e8cd89",
                "&:hover": { transform: "scale(1.02)" },
                transition: "transform 0.2s",
              }}
            >
              <StopCircleTwoTone />
              Finish
            </Button>
          </CardContent>
        </Card>
      )}

      <Modal
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        aria-labelledby="child-exhibit-modal"
      >
        <Box sx={modalStyle}>
          <Typography
            variant="h5"
            component="h1"
            sx={{
              mb: 3,
              color: "#12314d",
              textAlign: "center",
            }}
          >
            <strong> Add Exhibit Detail</strong>
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Types of Exhibit</InputLabel>
                <Select
                  value={newChildExhibit.catDesc}
                  onChange={(e) =>
                    handleChildExhibitChange(
                      "catDesc",
                      e.target.value as string
                    )
                  }
                  label="Category"
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.description}>
                      {category.description}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Item Name</InputLabel>
                <Select
                  value={newChildExhibit.itemname}
                  onChange={(e) =>
                    handleChildExhibitChange(
                      "itemname",
                      e.target.value as string
                    )
                  }
                  label="Item Name"
                >
                  {itemNameChoices.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              {(newChildExhibit.catDesc === "Vehicle" ||
                newChildExhibit.catDesc === "Weapon") && (
                <TextField
                  fullWidth
                  required
                  label="Model"
                  value={newChildExhibit.model}
                  onChange={(e) =>
                    handleChildExhibitChange("model", e.target.value)
                  }
                  variant="outlined"
                />
              )}
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                label="First Name"
                value={newChildExhibit.suspectFName}
                onChange={(e) =>
                  handleChildExhibitChange("suspectFName", e.target.value)
                }
                variant="outlined"
                error={validationErrors.suspectFName}
                helperText={
                  validationErrors.suspectFName &&
                  "Only Amharic and English letters allowed"
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Middle Name"
                value={newChildExhibit.suspectMName}
                onChange={(e) =>
                  handleChildExhibitChange("suspectMName", e.target.value)
                }
                variant="outlined"
                error={validationErrors.suspectMName}
                helperText={
                  validationErrors.suspectMName &&
                  "Only Amharic and English letters allowed"
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                label="Last Name"
                value={newChildExhibit.suspectLName}
                onChange={(e) =>
                  handleChildExhibitChange("suspectLName", e.target.value)
                }
                variant="outlined"
                error={validationErrors.suspectLName}
                helperText={
                  validationErrors.suspectLName &&
                  "Only Amharic and English letters allowed"
                }
              />
            </Grid>

            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={newChildExhibit.description}
                onChange={(e) =>
                  handleChildExhibitChange("description", e.target.value)
                }
                variant="outlined"
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                required
                type="number"
                label="Received Amount"
                value={newChildExhibit.receivedAmount}
                onChange={(e) =>
                  handleChildExhibitChange("receivedAmount", e.target.value)
                }
                variant="outlined"
                inputProps={{ min: 0 }}
                error={validationErrors.receivedAmount}
                helperText={
                  validationErrors.receivedAmount && "Must be a positive number"
                }
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Unit</InputLabel>
                <Select
                  value={newChildExhibit.unit}
                  onChange={(e) =>
                    handleChildExhibitChange("unit", e.target.value)
                  }
                  label="Unit"
                >
                  {unitOptions.map((unit) => (
                    <MenuItem key={unit.value} value={unit.value}>
                      {unit.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {newChildExhibit.catDesc === "Vehicle" && (
              <>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Motor Number"
                    value={newChildExhibit.motorNumber}
                    onChange={(e) =>
                      handleChildExhibitChange("motorNumber", e.target.value)
                    }
                    variant="outlined"
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Chassis Number"
                    value={newChildExhibit.chassisNumber}
                    onChange={(e) =>
                      handleChildExhibitChange("chassisNumber", e.target.value)
                    }
                    variant="outlined"
                  />
                </Grid>
              </>
            )}
          </Grid>

          <Box
            sx={{ mt: 4, display: "flex", justifyContent: "flex-end", gap: 2 }}
          >
            <Button
              variant="outlined"
              onClick={() => setIsDialogOpen(false)}
              startIcon={<Cancel />}
              sx={{
                color: "error.main",
                borderColor: "error.main",
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveChildExhibit}
              disabled={isSaving}
              startIcon={<Save />}
              sx={{
                bgcolor: "#12314d",
                color: "#e8cd89",
                "&:hover": { bgcolor: "primary.dark" },
              }}
            >
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default Exhibit;


// import axios from "axios";
// import React, { useState, useEffect } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import {
//   Paper,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Button,
//   Typography,
//   Box,
//   TextField,
//   MenuItem,
//   Grid,
//   Card,
//   CardContent,
//   CardHeader,
//   CircularProgress,
//   FormControl,
//   InputLabel,
//   Select,
//   Alert,
//   Modal,
//   Tabs,
//   Tab,
// } from "@mui/material";
// import {
//   Add,
//   Save,
//   Cancel,
//   InfoOutlined,
//   StopCircleTwoTone,
//   ArrowLeft,
// } from "@mui/icons-material";
// import { ChildExhibit, Exhibits } from "../../services/ExhibitServices";
// import { getExhibitByRequestId } from "../../services/RequestServices";
// import { CategoryModel } from "../../services/CategoryService";
// import notify from "../../components/notification/notify";

// interface LocationState {
//   requestId: string;
//   dailyRef: string;
//   exhibit: Exhibits;
//   isExhibitDisabled: boolean;
//   allowAddChilds: boolean;
// }

// const Exhibit: React.FC = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const state = location.state as LocationState;
//   const [activeTab, setActiveTab] = useState(0);
//   const [exhibitData, setExhibitData] = useState<Exhibits>({
//     id: state.exhibit.id ,
//     investigatorFName: state.exhibit.investigatorFName ,
//     investigatorMName: state.exhibit.investigatorMName ,
//     investigatorLName: state.exhibit.investigatorLName ,
//     receiptNo: state.exhibit.receiptNo ,
//     description: state.exhibit.description ,
//     receiverFName: state.exhibit.receiverFName ,
//     receiverMName: state.exhibit.receiverMName ,
//     receiverLName: state.exhibit.receiverLName ,
//     exhibitDate: state.exhibit.exhibitDate,
//     registrationNumber: state.exhibit.registrationNumber,
//     requestId: state.requestId,
//     status: state.exhibit.status,
//   });

//   const [categories, setCategories] = useState<CategoryModel[]>([]);
//   const [childExhibits, setChildExhibits] = useState<ChildExhibit[]>([]);
//   const [newChildExhibit, setNewChildExhibit] = useState<ChildExhibit>({
//     id: "",
//     exhibitId: exhibitData.id,
//     suspectFName: "",
//     suspectMName: "",
//     suspectLName: "",
//     itemname: "",
//     description: "",
//     catDesc: "",
//     model: "",
//     unit: "",
//     motorNumber: "",
//     chassisNumber: "",
//     receivedAmount: 0,
//     status: "",
//   });

//   const [itemNameChoices, setItemNameChoices] = useState<string[]>([]);

//   const measurementUnits = {
//     length: [
//       { label: "Meter (m)", value: "m", fullUnit: "Meters" },
//       { label: "Centimeter (cm)", value: "cm", fullUnit: "Centimeters" },
//       { label: "Millimeter (mm)", value: "mm", fullUnit: "Millimeters" },
//       { label: "Kilometer (km)", value: "km", fullUnit: "Kilometers" },
//     ],
//     volume: [
//       { label: "Liter (L)", value: "L", fullUnit: "Liters" },
//       { label: "Milliliter (mL)", value: "ml", fullUnit: "Milliliters" },
//       { label: "Centiliter (cL)", value: "cL", fullUnit: "Centiliters" },
//     ],
//     mass: [
//       { label: "Kilogram (kg)", value: "kg", fullUnit: "Kilograms" },
//       { label: "Gram (g)", value: "g", fullUnit: "Grams" },
//       { label: "Milligram (mg)", value: "mg", fullUnit: "Milligrams" },
//     ],
//     currency: [
//       { label: "Euro (€)", value: "euro", fullUnit: "Euros" },
//       { label: "Dollar ($)", value: "dollar", fullUnit: "Dollars" },
//       { label: "Pound (£)", value: "pound", fullUnit: "Pounds" },
//       { label: "Ureal", value: "ureal", fullUnit: "Ureals" },
//       { label: "Birr", value: "birr", fullUnit: "Birrs" },
//     ],
//     piece: [{ label: "Piece (pcs)", value: "pcs", fullUnit: "Pieces" }],
//   };

//   const [unitOptions, setUnitOptions] = useState(
//     Object.values(measurementUnits).flat()
//   );
// const currentDate = new Date().toISOString().split("T")[0];
//   const [isDialogOpen, setIsDialogOpen] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);
//   const [isFetchingChildren, setIsFetchingChildren] = useState(false);
//   const [isExhibitRegistered, setIsExhibitRegistered] = useState(
//     !!state?.isExhibitDisabled || !!state?.exhibit?.id
//   );

//   useEffect(() => {
//     const fetchExhibitData = async () => {
//       try {
//         const exhibit = await getExhibitByRequestId(exhibitData.requestId);
//         if (!exhibit) {
//           console.error("No exhibit data found.");
//           notify.error("No exhibit data found.");
//           return;
//         }
//         setExhibitData({
//           id: exhibitData.id ,
//           investigatorFName: state.exhibit.investigatorFName ,
//           investigatorMName: state.exhibit.investigatorMName ,
//           investigatorLName: state.exhibit.investigatorLName ,
//           receiptNo: state.exhibit.receiptNo ,
//           description: state.exhibit.description ,
//           receiverFName: state.exhibit.receiverFName ,
//           receiverMName: state.exhibit.receiverMName ,
//           receiverLName: state.exhibit.receiverLName ,
//           exhibitDate: state.exhibit.exhibitDate ,
//           registrationNumber: state.exhibit.registrationNumber ,
//           requestId: exhibitData.requestId ,
//           status: state.exhibit.status ,
//         });
//         setNewChildExhibit((prev) => ({
//           ...prev,
//           exhibitId: exhibitData.id ,
//         }));
//       } catch (error) {
//         console.error("Error fetching exhibit data:", error);
//         notify.error("Error fetching exhibit data");
//       }
//     };

//     const fetchChildExhibits = async () => {
//       if (!exhibitData.id) return;
//       setIsFetchingChildren(true);
//       try {
//         const token = localStorage.getItem("token");
//         const response: any = await axios.get<ChildExhibit[]>(
//           `http://localhost:9191/adminuser/exhibitChild/${exhibitData.id}/byexhibit`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
//         setChildExhibits(response.data.data || []);
//       } catch (err: any) {
//         console.error(
//           err.response?.data?.message || "Error fetching exhibit children"
//         );
//         notify.error("Error fetching exhibit children");
//       } finally {
//         setIsFetchingChildren(false);
//       }
//     };

//     const fetchCategories = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const response: any = await axios.get(
//           "http://localhost:9191/admin/category/all",
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
//         setCategories(response.data.data);
//       } catch (error) {
//         console.error("Error fetching categories:", error);
//         notify.error("Error fetching categories:");
//       }
//     };

//     fetchExhibitData();
//     fetchChildExhibits();
//     fetchCategories();
//   }, [state.requestId, exhibitData.id]);

//   const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
//     setActiveTab(newValue);
//   };

//   const handleExhibitChange = (field: keyof Exhibits, value: string) => {
//     setExhibitData({
//       ...exhibitData,
//       [field]: value,
//     });
//   };

//   const handleChildExhibitChange = (
//     field: keyof ChildExhibit,
//     value: string
//   ) => {
//     setNewChildExhibit((prev) => ({
//       ...prev,
//       [field]: field === "receivedAmount" ? Number(value) : value,
//     }));

//     if (field === "catDesc") {
//       const selectedCategory = categories.find(
//         (cat) => cat.description === value
//       );
//       if (!selectedCategory) {
//         notify.error("Selected category not found");
//         return;
//       }
//       axios
//         .get(`http://localhost:9191/admin/item/${selectedCategory.id}`, {
//           headers: {
//             Authorization: "Bearer " + localStorage.getItem("token"),
//           },
//         })
//         .then((response: any) => {
//           const items = response.data.data || [];
//           setItemNameChoices(items);
//         })
//         .catch((error) => {
//           console.error("Error fetching items:", error);
//           notify.error("Failed to load items for this category");
//           setItemNameChoices([]);
//         });

//       let newUnitOptions = [];
//       switch (value) {
//         case "Drug":
//         case "Wild Animal":
//           newUnitOptions = measurementUnits.mass;
//           break;
//         case "Weapon":
//         case "Vehicle":
//           newUnitOptions = measurementUnits.piece;
//           break;
//         case "Money":
//           newUnitOptions = measurementUnits.currency;
//           break;
//         case "Other Exhibits":
//           newUnitOptions = [
//             ...measurementUnits.mass,
//             ...measurementUnits.length,
//             ...measurementUnits.volume,
//           ];
//           break;
//         default:
//           newUnitOptions = unitOptions;
//       }
//       setUnitOptions(newUnitOptions);
//       setNewChildExhibit((prev) => ({ ...prev, itemname: "" }));
//     }
//   };

//   const handleRegisterExhibit = async () => {
//     const missingFields = [];

//     if (!exhibitData.investigatorFName) {
//       missingFields.push("Investigator First Name");
//     }

//     if (!exhibitData.investigatorLName) {
//       missingFields.push("Investigator Last Name");
//     }

//     if (!exhibitData.receiptNo) {
//       missingFields.push("Receipt Number");
//     }

//     if (!exhibitData.description) {
//       missingFields.push("Description");
//     }

//     if (!exhibitData.receiverFName) {
//       missingFields.push("Receiver First Name");
//     }

//     if (!exhibitData.receiverLName) {
//       missingFields.push("Receiver Last Name");
//     }

//     if (!exhibitData.exhibitDate) {
//       missingFields.push("Exhibit Date");
//     }

//     if (!exhibitData.registrationNumber) {
//       missingFields.push("Registration Number");
//     }

//     if (!exhibitData.requestId) {
//       missingFields.push("Request ID");
//     }

//     if (missingFields.length > 0) {
//       notify.error(
//         `Please fill in the following required fields: ${missingFields.join(
//           ", "
//         )}.`
//       );
//       return;
//     }

//     setIsLoading(true);
//     try {
//       const token = localStorage.getItem("token");
//       const role = localStorage.getItem("role");
//       if (role !== "ADMIN") {
//         notify.error("You are not authorized to perform this action");
//       }

//       const result: any = await axios.post(
//         `http://localhost:9191/admin/exhibits/add`,
//         exhibitData,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       const newExhibitId = result.data?.data?.id;
//       setExhibitData((prev) => ({ ...prev, id: newExhibitId }));
//       setNewChildExhibit((prev) => ({
//         ...prev,
//         exhibitId: newExhibitId,
//       }));
//       setIsExhibitRegistered(true);
//       notify.success(
//         "Exhibit registered successfully. You can now register child exhibits."
//       );
//       await axios.put(
//         `http://localhost:9191/admin/requestExhibit/${exhibitData.requestId}/status`,
//         null,
//         {
//           params: { newStatus: "Pending" },
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       setActiveTab(1); // Switch to child exhibits tab after successful registration
//     } catch (error) {
//       console.error("Failed to register exhibit:", error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleSaveChildExhibit = async () => {
//     const missingFields = [];

//     if (!newChildExhibit.suspectFName) {
//       missingFields.push("First Name");
//     }

//     if (!newChildExhibit.suspectLName) {
//       missingFields.push("Last Name");
//     }

//     if (!newChildExhibit.description) {
//       missingFields.push("Description");
//     }

//     if (!newChildExhibit.catDesc) {
//       missingFields.push("Types of Exhibit");
//     }

//     if (!newChildExhibit.unit) {
//       missingFields.push("Unit");
//     }

//     if (!newChildExhibit.receivedAmount) {
//       missingFields.push("Received Amount");
//     }

//     if (missingFields.length > 0) {
//       notify.error(
//         `Please fill in the required fields: ${missingFields.join(", ")}.`
//       );
//       return;
//     }
//     if (!newChildExhibit.exhibitId) {
//       notify.error("Parent exhibit must be registered first.");
//       return;
//     }

//     setIsSaving(true);
//     try {
//       const token = localStorage.getItem("token");
//       const response: any = await axios.post(
//         `http://localhost:9191/adminuser/exhibitChild/add?exhibitId=${newChildExhibit.exhibitId}`,
//         newChildExhibit,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       setChildExhibits((prev) => [...prev, response.data.data]);
//       setNewChildExhibit((prev) => ({
//         ...prev,
//         id: "",
//         exhibitId: newChildExhibit.exhibitId,
//         suspectFName: "",
//         suspectMName: "",
//         suspectLName: "",
//         description: "",
//         itemname: "",
//         catDesc: "",
//         model: "",
//         unit: "",
//         status: "",
//         motorNumber: "",
//         chassisNumber: "",
//         receivedAmount: 0,
//       }));
//       setIsDialogOpen(false);
//       notify.success("Child Exhibit Registered Successfully");
//       await axios.put(
//         `http://localhost:9191/admin/exhibits/${exhibitData.id}/status`,
//         null,
//         {
//           params: { newStatus: "Active" },
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//     } catch (error) {
//       console.error("Error saving child exhibit:", error);
//       notify.error("Error saving child exhibit");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleBackToRequests = () => {
//     if (isExhibitRegistered && childExhibits.length === 0) {
//       const confirm = window.confirm(
//         "You haven't registered any child exhibits. Are you sure you want to go back?"
//       );
//       if (!confirm) return;
//     }
//     navigate(-1);
//   };

//   const handleFinish = async () => {
//     if (isExhibitRegistered && childExhibits.length > 0) {
//       navigate("/exhibit");
//       const token = localStorage.getItem("token");
//       await axios.put(
//         `http://localhost:9191/admin/requestExhibit/${exhibitData.requestId}/status`,
//         null,
//         {
//           params: { newStatus: "Accepted" },
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//     } else {
//       notify.error(
//         "Please ensure the exhibit is registered and child exhibits are added before finishing."
//       );
//     }
//   };

//   const modalStyle = {
//     position: "absolute" as "absolute",
//     top: "50%",
//     left: "50%",
//     transform: "translate(-50%, -50%)",
//     width: "80%",
//     maxWidth: 1200,
//     bgcolor: "background.paper",
//     boxShadow: 24,
//     p: 4,
//     borderRadius: 5,
//     maxHeight: "90vh",
//     overflowY: "auto",
//   };

//   return (
//     <Box
//       sx={{
//         minHeight: "100vh",
//         bgcolor: "#f5f5f5",
//         padding: 2,
//         borderRadius: 5,
//       }}
//     >
//       <Box
//         sx={{
//           display: "flex",
//           gap: 30,
//           mb: 1,
//         }}
//       >
//         <Button
//           startIcon={<ArrowLeft />}
//           onClick={handleBackToRequests}
//           sx={{ bgcolor: "#12314d", color: "#e8cd89" }}
//         >
//           Back
//         </Button>
//         <Typography variant="h5" align="center" color="#12314d">
//           <strong> Exhibit Registration</strong>
//         </Typography>
//       </Box>

//       <Tabs
//         value={activeTab}
//         onChange={handleTabChange}
//         sx={{ mb: 2 }}
//         indicatorColor="primary"
//         textColor="primary"
//       >
//         <Tab label="Parent Registration" />
//         <Tab label="Child Exhibits" disabled={!isExhibitRegistered} />
//       </Tabs>

//       {activeTab === 0 && (
//         <Card elevation={3} sx={{ mb: 1 }}>
//           {isExhibitRegistered && (
//             <Box sx={{ mx: 2, mt: 2 }}>
//               <Alert severity="info" icon={<InfoOutlined />}>
//                 <Typography variant="body2">
//                   This exhibit is registered. Add child exhibits please!
//                 </Typography>
//               </Alert>
//             </Box>
//           )}

//           <CardContent>
//             <Grid container spacing={3}>
//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Request ID"
//                   value={exhibitData.requestId}
//                   disabled
//                   variant="outlined"
//                   sx={{ bgcolor: "#f5f5f5" }}
//                 />
//               </Grid>

//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Exhibit Registration Number"
//                   value={exhibitData.registrationNumber}
//                   onChange={(e) =>
//                     handleExhibitChange("registrationNumber", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>
//               <Grid item xs={12} md={4}>
//                 <TextField
//                   required
//                   fullWidth
//                   label="Receipt Number"
//                   value={exhibitData.receiptNo}
//                   onChange={(e) =>
//                     handleExhibitChange("receiptNo", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>
//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Investigator First Name"
//                   value={exhibitData.investigatorFName}
//                   onChange={(e) =>
//                     handleExhibitChange("investigatorFName", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>
//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Investigator Middle Name"
//                   value={exhibitData.investigatorMName}
//                   onChange={(e) =>
//                     handleExhibitChange("investigatorMName", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>
//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Investigator Last Name"
//                   value={exhibitData.investigatorLName}
//                   onChange={(e) =>
//                     handleExhibitChange("investigatorLName", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>

//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Receiver First Name"
//                   value={exhibitData.receiverFName}
//                   onChange={(e) =>
//                     handleExhibitChange("receiverFName", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>
//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Receiver Middle Name"
//                   value={exhibitData.receiverMName}
//                   onChange={(e) =>
//                     handleExhibitChange("receiverMName", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>
//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Receiver Last Name"
//                   value={exhibitData.receiverLName}
//                   onChange={(e) =>
//                     handleExhibitChange("receiverLName", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>

//               <Grid item xs={12} md={4}>
//                 <TextField
//                   fullWidth
//                   required
//                   label="Exhibit Date"
//                   type="date"
//                      inputProps={{ max: currentDate }} 
//                   onKeyDown={(e) => e.preventDefault()}
//                   value={exhibitData.exhibitDate}
//                   onChange={(e) =>
//                     handleExhibitChange("exhibitDate", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   InputLabelProps={{ shrink: true }}
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>
//               <Grid item xs={12} md={6} maxHeight={1}>
//                 <TextField
//                   fullWidth
//                   multiline
//                   rows={2}
//                   label="Description"
//                   value={exhibitData.description}
//                   onChange={(e) =>
//                     handleExhibitChange("description", e.target.value)
//                   }
//                   disabled={isExhibitRegistered}
//                   variant="outlined"
//                   sx={isExhibitRegistered ? { bgcolor: "#f5f5f5" } : {}}
//                 />
//               </Grid>
//             </Grid>

//             {!isExhibitRegistered && (
//               <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
//                 <Button
//                   onClick={handleRegisterExhibit}
//                   disabled={isLoading}
//                   variant="contained"
//                   startIcon={<Save />}
//                   sx={{
//                     bgcolor: "#12314d",
//                     color: "#e8cd89",
//                     "&:hover": { transform: "scale(1.02)" },
//                     transition: "transform 0.2s",
//                   }}
//                 >
//                   {isLoading ? "Saving..." : "Save Exhibit"}
//                 </Button>
//               </Box>
//             )}
//           </CardContent>
//         </Card>
//       )}

//       {activeTab === 1 && (
//         <Card elevation={3} sx={{ color: "#12314d" }}>
//           <CardHeader
//             title="Exhibit Detail"
//             action={
//               <Button
//                 variant="contained"
//                 color="primary"
//                 startIcon={<Add />}
//                 onClick={() => setIsDialogOpen(true)}
//                 disabled={!isExhibitRegistered}
//                 sx={{
//                   bgcolor: "#12314d",
//                   color: "#e8cd89",
//                   "&:hover": { transform: "scale(1.02)" },
//                   transition: "transform 0.2s",
//                 }}
//               >
//                 Add Exhibit Detail
//               </Button>
//             }
//             sx={{
//               borderBottom: "1px solid #e0e0e0",
//               "& .MuiCardHeader-title": { fontSize: "1.5rem", fontWeight: 600 },
//             }}
//           />

//           <CardContent sx={{ p: 3 }}>
//             {isFetchingChildren ? (
//               <Box
//                 sx={{
//                   display: "flex",
//                   justifyContent: "center",
//                   alignItems: "center",
//                   py: 4,
//                 }}
//               >
//                 <CircularProgress size={30} sx={{ mr: 2 }} />
//                 <Typography>Loading child exhibits...</Typography>
//               </Box>
//             ) : childExhibits.length > 0 ? (
//               <TableContainer component={Paper} variant="outlined">
//                 <Table sx={{ minWidth: 650 }}>
//                   <TableHead>
//                     <TableRow sx={{ bgcolor: "#f5f5f5" }}>
//                       <TableCell sx={{ fontWeight: 600 }}>Id</TableCell>
//                       <TableCell sx={{ fontWeight: 600 }}>
//                         Suspect Full Name
//                       </TableCell>
//                       <TableCell sx={{ fontWeight: 600 }}>Item Name</TableCell>
//                       <TableCell sx={{ fontWeight: 600 }}>
//                         Description
//                       </TableCell>
//                       <TableCell sx={{ fontWeight: 600 }}>
//                         Exhibit Type
//                       </TableCell>
//                       <TableCell sx={{ fontWeight: 600 }}>Model</TableCell>
//                       <TableCell sx={{ fontWeight: 600 }}>
//                         Received Amount
//                       </TableCell>
//                       <TableCell sx={{ fontWeight: 600 }}>Unit</TableCell>
//                       {newChildExhibit.catDesc === "Vehicle" && (
//                         <>
//                           <TableCell sx={{ fontWeight: 600 }}>
//                             Motor Number
//                           </TableCell>
//                           <TableCell sx={{ fontWeight: 600 }}>
//                             Chassis Number
//                           </TableCell>
//                         </>
//                       )}
//                       <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
//                     </TableRow>
//                   </TableHead>
//                   <TableBody>
//                     {childExhibits.map((child, index) => (
//                       <TableRow
//                         key={child.id || index}
//                         sx={{
//                           "&:hover": { bgcolor: "#f9f9f9" },
//                           transition: "background-color 0.2s",
//                         }}
//                       >
//                         <TableCell>{child.id}</TableCell>
//                         <TableCell>
//                           {child.suspectFName ? child.suspectFName + " " : ""}
//                           {child.suspectMName ? child.suspectMName + " " : ""}
//                           {child.suspectLName}{" "}
//                         </TableCell>
//                         <TableCell sx={{ fontWeight: 500 }}>
//                           {child.itemname}
//                         </TableCell>
//                         <TableCell sx={{ fontWeight: 500 }}>
//                           {child.description}
//                         </TableCell>
//                         <TableCell>{child.catDesc}</TableCell>
//                         <TableCell>{child.model}</TableCell>
//                         <TableCell>{child.receivedAmount}</TableCell>
//                         <TableCell>{child.unit}</TableCell>

//                         {newChildExhibit.catDesc === "Vehicle" && (
//                           <>
//                             <TableCell>{child.motorNumber}</TableCell>
//                             <TableCell>{child.chassisNumber}</TableCell>
//                           </>
//                         )}

//                         <TableCell>{child.status}</TableCell>
//                       </TableRow>
//                     ))}
//                   </TableBody>
//                 </Table>
//               </TableContainer>
//             ) : (
//               <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
//                 <Typography>
//                   {exhibitData.id
//                     ? "No child exhibits registered yet."
//                     : "Register the main exhibit first to add child exhibits."}
//                 </Typography>
//               </Box>
//             )}
//             <Button
//               onClick={handleFinish}
//               variant="contained"
//               disabled={!isExhibitRegistered || childExhibits.length === 0}
//               sx={{
//                 bgcolor: "#12314d",
//                 color: "#e8cd89",
//                 "&:hover": { transform: "scale(1.02)" },
//                 transition: "transform 0.2s",
//               }}
//             >
//               <StopCircleTwoTone />
//               Finish
//             </Button>
//           </CardContent>
//         </Card>
//       )}

//       <Modal
//         open={isDialogOpen}
//         onClose={() => setIsDialogOpen(false)}
//         aria-labelledby="child-exhibit-modal"
//       >
//         <Box sx={modalStyle}>
//           <Typography
//             variant="h5"
//             component="h1"
//             sx={{
//               mb: 3,
//               color: "#12314d",
//               textAlign: "center",
//             }}
//           >
//             <strong> Add Exhibit Detail</strong>
//           </Typography>

//           <Grid container spacing={3}>
//             <Grid item xs={12} md={4}>
//               <FormControl fullWidth required>
//                 <InputLabel>Types of Exhibit</InputLabel>
//                 <Select
//                   value={newChildExhibit.catDesc}
//                   onChange={(e) =>
//                     handleChildExhibitChange(
//                       "catDesc",
//                       e.target.value as string
//                     )
//                   }
//                   label="Category"
//                 >
//                   {categories.map((category) => (
//                     <MenuItem key={category.id} value={category.description}>
//                       {category.description}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl>
//             </Grid>

//             <Grid item xs={12} md={4}>
//               <FormControl fullWidth required>
//                 <InputLabel>Item Name</InputLabel>
//                 <Select
//                   value={newChildExhibit.itemname}
//                   onChange={(e) =>
//                     handleChildExhibitChange(
//                       "itemname",
//                       e.target.value as string
//                     )
//                   }
//                   label="Item Name"
//                 >
//                   {itemNameChoices.map((item) => (
//                     <MenuItem key={item} value={item}>
//                       {item}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl>
//             </Grid>

//             <Grid item xs={12} md={4}>
//               {(newChildExhibit.catDesc === "Vehicle" ||
//                 newChildExhibit.catDesc === "Weapon") && (
//                 <TextField
//                   fullWidth
//                   required
//                   label="Model"
//                   value={newChildExhibit.model}
//                   onChange={(e) =>
//                     handleChildExhibitChange("model", e.target.value)
//                   }
//                   variant="outlined"
//                 />
//               )}
//             </Grid>

//             {["suspectFName", "suspectMName", "suspectLName"].map((field) => (
//               <Grid item xs={12} md={4} key={field}>
//                 <TextField
//                   fullWidth
//                   required
//                   label={field
//                     .replace(/([A-Z])/g, " $1")
//                     .replace(/^./, (str) => str.toUpperCase())}
//                   value={newChildExhibit[field as keyof ChildExhibit]}
//                   onChange={(e) =>
//                     handleChildExhibitChange(
//                       field as keyof ChildExhibit,
//                       e.target.value
//                     )
//                   }
//                   variant="outlined"
//                 />
//               </Grid>
//             ))}

//             <Grid item xs={12} md={8}>
//               <TextField
//                 fullWidth
//                 multiline
//                 rows={2}
//                 label="Description"
//                 value={newChildExhibit.description}
//                 onChange={(e) =>
//                   handleChildExhibitChange("description", e.target.value)
//                 }
//                 variant="outlined"
//               />
//             </Grid>

//             <Grid item xs={12} md={4}>
//               <TextField
//                 fullWidth
//                 required
//                 type="number"
//                 label="Received Amount"
//                 value={newChildExhibit.receivedAmount}
//                 onChange={(e) =>
//                   handleChildExhibitChange("receivedAmount", e.target.value)
//                 }
//                 variant="outlined"
//               />
//             </Grid>
//             <Grid item xs={12} md={4}>
//               <FormControl fullWidth required>
//                 <InputLabel>Unit</InputLabel>
//                 <Select
//                   value={newChildExhibit.unit}
//                   onChange={(e) =>
//                     handleChildExhibitChange("unit", e.target.value)
//                   }
//                   label="Unit"
//                 >
//                   {unitOptions.map((unit) => (
//                     <MenuItem key={unit.value} value={unit.value}>
//                       {unit.label}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl>
//             </Grid>

//             {newChildExhibit.catDesc === "Vehicle" && (
//               <>
//                 <Grid item xs={12} md={4}>
//                   <TextField
//                     fullWidth
//                     label="Motor Number"
//                     value={newChildExhibit.motorNumber}
//                     onChange={(e) =>
//                       handleChildExhibitChange("motorNumber", e.target.value)
//                     }
//                     variant="outlined"
//                   />
//                 </Grid>
//                 <Grid item xs={12} md={4}>
//                   <TextField
//                     fullWidth
//                     label="Chassis Number"
//                     value={newChildExhibit.chassisNumber}
//                     onChange={(e) =>
//                       handleChildExhibitChange("chassisNumber", e.target.value)
//                     }
//                     variant="outlined"
//                   />
//                 </Grid>
//               </>
//             )}
//           </Grid>

//           <Box
//             sx={{ mt: 4, display: "flex", justifyContent: "flex-end", gap: 2 }}
//           >
//             <Button
//               variant="outlined"
//               onClick={() => setIsDialogOpen(false)}
//               startIcon={<Cancel />}
//               sx={{
//                 color: "error.main",
//                 borderColor: "error.main",
//               }}
//             >
//               Cancel
//             </Button>
//             <Button
//               variant="contained"
//               onClick={handleSaveChildExhibit}
//               disabled={isSaving}
//               startIcon={<Save />}
//               sx={{
//                 bgcolor: "#12314d",
//                 color: "#e8cd89",
//                 "&:hover": { bgcolor: "primary.dark" },
//               }}
//             >
//               {isSaving ? "Saving..." : "Save"}
//             </Button>
//           </Box>
//         </Box>
//       </Modal>
//     </Box>
//   );
// };

// export default Exhibit;
