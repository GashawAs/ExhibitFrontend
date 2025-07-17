import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  CardActions,
  CircularProgress,
  Modal,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { Update, Delete, Save, Cancel } from "@mui/icons-material";
import axios from "axios";
import notify from "../../components/notification/notify";

interface Exhibit {
  id: string;
  registrationNumber: string;
  receiptNo: string;
  exhibitDate: string;
  description: string;
  requestId: string;
  investigatorFName: string;
  investigatorMName: string;
  investigatorLName: string;
  receiverFName: string;
  receiverMName: string;
  receiverLName: string;
  status: string;
}

interface ChildExhibit {
  id: string;
  suspectFName: string;
  suspectMName: string;
  suspectLName: string;
  itemname: string;
  description: string;
  catDesc: string;
  receivedAmount: number;
  unit: string;
  status: string;
}
const currentDate = new Date().toISOString().split("T")[0];
// Measurement units data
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

const ExhibitDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [exhibit, setExhibit] = useState<Exhibit | null>(null);
  const [childExhibits, setChildExhibits] = useState<ChildExhibit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openUpdateModal, setOpenUpdateModal] = useState(false);
  const [openChildUpdateModal, setOpenChildUpdateModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openChildDeleteDialog, setOpenChildDeleteDialog] = useState(false);
  const [currentChild, setCurrentChild] = useState<ChildExhibit | null>(null);
  const [updatedExhibit, setUpdatedExhibit] = useState<Partial<Exhibit>>({});
  const [updatedChild, setUpdatedChild] = useState<Partial<ChildExhibit>>({});
  const [categories, setCategories] = useState<any[]>([]);
  const [itemNames, setItemNames] = useState<any[]>([]);
  const [unitOptions, setUnitOptions] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;

    const fetchExhibit = async (): Promise<void> => {
      try {
        const token = localStorage.getItem("token");
        setLoading(true);
        setError(null);

        // Fetch exhibit data
        const response = await axios.get<{
          data: Exhibit;
        }>(`http://localhost:9191/adminuser/exhibits/${id}/exhibit`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setExhibit(response.data.data);
        setUpdatedExhibit(response.data.data);

        // Fetch child exhibits
        const childResponse = await axios.get<{
          data: ChildExhibit[];
        }>(`http://localhost:9191/adminuser/exhibitChild/${id}/byexhibit`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setChildExhibits(
          Array.isArray(childResponse.data?.data) ? childResponse.data.data : []
        );

        // Fetch categories
        const categoriesResponse:any = await axios.get(
          "http://localhost:9191/adminuser/category/all",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setCategories(categoriesResponse.data.data || []);
      } catch (err) {
        console.error("Error fetching exhibit details:", err);
        setError("Failed to load exhibit details.");
      } finally {
        setLoading(false);
      }
    };

    fetchExhibit();
  }, [id]);

  // Fetch item names when category changes
  useEffect(() => {
    const fetchItemNames = async () => {
      if (!updatedChild.catDesc) return;

      try {
        const token = localStorage.getItem("token");
        const selectedCategory = categories.find(
          (cat) => cat.description === updatedChild.catDesc
        );
        if (!selectedCategory) return;

        const response:any = await axios.get(
          `http://localhost:9191/adminuser/item/${selectedCategory.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setItemNames(response.data.data || []);
      } catch (err) {
        console.error("Error fetching items:", err);
        notify.error("Failed to load items for this category");
      }
    };

    fetchItemNames();
  }, [updatedChild.catDesc, categories]);

  const handleUpdateExhibit = () => {
    setOpenUpdateModal(true);
  };

  const handleCloseUpdateModal = () => {
    setOpenUpdateModal(false);
  };

  const handleChildUpdate = (child: ChildExhibit) => {
    setCurrentChild(child);
    setUpdatedChild(child);
    setOpenChildUpdateModal(true);
  };

  const handleCloseChildUpdateModal = () => {
    setOpenChildUpdateModal(false);
    setCurrentChild(null);
    setUpdatedChild({});
  };

  const handleExhibitChange = (field: keyof Exhibit, value: string) => {
    setUpdatedExhibit((prev) => ({ ...prev, [field]: value }));
  };

  // const handleChildChange = (field: keyof ChildExhibit, value: string) => {
  //   setUpdatedChild((prev) => ({ ...prev, [field]: value }));
  // };

  const handleChildChange = (field: keyof ChildExhibit, value: string) => {
    setUpdatedChild((prev) => ({ ...prev, [field]: value }));

    if (field === "catDesc") {
      const selectedCategory = categories.find(
        (cat) => cat.description === value
      );
      if (!selectedCategory) {
        notify.error("Selected category not found");
        return;
      }

      // Fetch items for the selected category
      axios
        .get(`http://localhost:9191/adminuser/item/${selectedCategory.id}`, {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        })
        .then((response: any) => {
          const items = response.data.data || [];
          setItemNames(items);
        })
        .catch((error) => {
          console.error("Error fetching items:", error);
          notify.error("Failed to load items for this category");
          setItemNames([]);
        });

      // Set unit options based on category
      let newUnitOptions: React.SetStateAction<any[]> = [];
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
          newUnitOptions = [];
      }
      setUnitOptions(newUnitOptions);

      // Reset itemname and unit when category changes
      setUpdatedChild((prev) => ({
        ...prev,
        itemname: "",
        unit: value === "Money" ? "" : prev.unit, // Keep unit if not Money, else reset
      }));
    }

    // If category is Money and itemname changes, update unit to match
    if (field === "itemname" && updatedChild.catDesc === "Money") {
      setUpdatedChild((prev) => ({ ...prev, unit: value }));
    }
  };
  const saveExhibitUpdates = async () => {
    if (!exhibit || !updatedExhibit) return;

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:9191/adminuser/exhibits/${exhibit.id}/update`,
        updatedExhibit,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      notify.success("Update Exhibit Successfully");
      setExhibit((prev) => ({ ...prev, ...updatedExhibit } as Exhibit));
      setOpenUpdateModal(false);
    } catch (err) {
      console.error("Error updating exhibit:", err);
      setError("Failed to update exhibit.");
    }
  };

  const saveChildUpdates = async () => {
    if (!currentChild || !updatedChild) return;

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:9191/adminuser/exhibitChild/${currentChild.id}/update`,
        updatedChild,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      notify.success("Update child Exhibit Successfully");
      setChildExhibits((prev) =>
        prev.map((child) =>
          child.id === currentChild.id
            ? ({ ...child, ...updatedChild } as ChildExhibit)
            : child
        )
      );
      setOpenChildUpdateModal(false);
    } catch (err) {
      console.error("Error updating child exhibit:", err);
      setError("Failed to update child exhibit.");
    }
  };

  const handleDeleteExhibit = () => {
    setOpenDeleteDialog(true);
  };

  const handleDeleteChild = (childId: string) => {
    setCurrentChild(childExhibits.find((c) => c.id === childId) || null);
    setOpenChildDeleteDialog(true);
  };

  const confirmDeleteExhibit = async () => {
    if (!exhibit) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:9191/adminuser/exhibits/${exhibit.id}/delete`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      notify.success("Exhibit successfully deleted");
      navigate("/allexhibit");
    } catch (err) {
      console.error("Error deleting exhibit:", err);
      setError("Failed to delete exhibit.");
    } finally {
      setOpenDeleteDialog(false);
    }
  };

  const confirmDeleteChild = async () => {
    if (!currentChild) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:9191/adminuser/exhibitChild/${currentChild.id}/delete`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      notify.success("Exhibit Child successfully deleted");
      setChildExhibits((prev) =>
        prev.filter((child) => child.id !== currentChild.id)
      );
    } catch (err) {
      console.error("Error deleting child exhibit:", err);
      setError("Failed to delete child exhibit.");
    } finally {
      setOpenChildDeleteDialog(false);
      setCurrentChild(null);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" sx={{ p: 2 }}>
        {error}
      </Typography>
    );
  }

  if (!exhibit) {
    return <Typography sx={{ p: 2 }}>Exhibit not found.</Typography>;
  }

  return (
    <Box sx={{ maxWidth: 1200, margin: "auto", p: 2 }}>
      <Card variant="outlined" sx={{ boxShadow: 3, borderRadius: 2 }}>
        <Typography
          variant="h5"
          sx={{
            m: 1,
            fontWeight: "normal",
            color: "#12314d",
            textAlign: "center",
          }}
        >
          <strong>Exhibit Detail</strong>
        </Typography>
        <CardContent>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
              border: 1,
              p: 3,
              borderRadius: 3,
            }}
          >
            <Box>
              <Typography variant="body1" paragraph>
                <strong>Exhibit ID:</strong> {exhibit.id}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong> Registration Number:</strong>{" "}
                {exhibit.registrationNumber}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Receipt Number:</strong> {exhibit.receiptNo}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Exhibit Date:</strong>{" "}
                {new Date(exhibit.exhibitDate).toLocaleDateString()}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Description:</strong> {exhibit.description}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Status:</strong> {exhibit.status}
              </Typography>
            </Box>

            <Box borderLeft={1} p={3}>
              <Typography
                variant="body1"
                sx={{
                  fontFamily: "'Roboto', sans-serif",
                  fontWeight: 500,
                }}
              >
                <strong>Investigator Full Name</strong>
              </Typography>

              <Typography variant="body1" paragraph>
                {`${exhibit.investigatorFName} ${exhibit.investigatorMName} ${exhibit.investigatorLName}`}
              </Typography>

              <Typography variant="body1" gutterBottom>
                <strong>Receiver Full Name</strong>
              </Typography>

              <Typography variant="body1" paragraph>
                {`${exhibit.receiverFName} ${exhibit.receiverMName} ${exhibit.receiverLName}`}
              </Typography>

              <Box>
                <CardActions sx={{ p: 2, gap: 1 }}>
                  <Button
                    variant="contained"
                    startIcon={<Update />}
                    onClick={handleUpdateExhibit}
                    sx={{
                      background: "#12314d",
                      color: "#e8cd89",
                      fontWeight: "normal",
                      borderRadius: "8px",
                      textTransform: "none",
                    }}
                  >
                    Update Exhibit
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Delete />}
                    onClick={handleDeleteExhibit}
                    sx={{
                      background: "#d32f2f",
                      color: "white",
                      fontWeight: "normal",
                      borderRadius: "8px",
                      textTransform: "none",
                      "&:hover": {
                        background: "#b71c1c",
                      },
                    }}
                  >
                    Delete Exhibit
                  </Button>
                </CardActions>
              </Box>
            </Box>
          </Box>

          <Box sx={{ mt: 4 }}>
            <Typography
              variant="h5"
              color="#12314d"
              gutterBottom
              sx={{ color: "#153c59", textAlign: "center", mt: 2 }}
            >
              <strong>Child Exhibit</strong>
              <hr />
            </Typography>
            {childExhibits.length > 0 ? (
              <Table sx={{ minWidth: 600 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Suspect Name</TableCell>
                    <TableCell>Exhibit Type</TableCell>
                    <TableCell>Item Name</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {childExhibits.map((child) => (
                    <TableRow key={child.id}>
                      <TableCell>{child.id}</TableCell>
                      <TableCell>
                        {`${child.suspectFName} ${child.suspectMName} ${child.suspectLName}`}
                      </TableCell>
                      <TableCell>{child.catDesc}</TableCell>
                      <TableCell>{child.itemname}</TableCell>
                      <TableCell>
                        {child.receivedAmount} {child.unit}
                      </TableCell>
                      <TableCell>{child.status}</TableCell>
                      <TableCell>{child.description}</TableCell>
                      <TableCell sx={{ display: "flex", gap: 1 }}>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<Update />}
                          onClick={() => handleChildUpdate(child)}
                          sx={{
                            background: "#12314d",
                            color: "#e8cd89",
                            fontWeight: "normal",
                            borderRadius: "8px",
                            textTransform: "none",
                          }}
                        >
                          Update
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<Delete />}
                          onClick={() => handleDeleteChild(child.id)}
                          sx={{
                            background: "#d32f2f",
                            color: "white",
                            fontWeight: "normal",
                            borderRadius: "8px",
                            textTransform: "none",
                            "&:hover": {
                              background: "#b71c1c",
                            },
                          }}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Typography color="text.secondary">
                No child exhibits registered yet.
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Update Exhibit Modal */}
      <Modal
        open={openUpdateModal}
        onClose={handleCloseUpdateModal}
        aria-labelledby="update-exhibit-modal"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "60%",
            transform: "translate(-50%, -50%)",
            width: "80%",
            maxWidth: 800,
            bgcolor: "background.paper",
            p: 2,
            borderRadius: 2,
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          <Typography variant="h5" color="#12314d" gutterBottom>
            Update Exhibit
          </Typography>

          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
            <TextField
              label="Registration Number"
              value={updatedExhibit.registrationNumber || ""}
              onChange={(e) =>
                handleExhibitChange("registrationNumber", e.target.value)
              }
              fullWidth
              margin="normal"
            />
            <TextField
              label="Receipt Number"
              value={updatedExhibit.receiptNo || ""}
              onChange={(e) => handleExhibitChange("receiptNo", e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Exhibit Date"
              type="date"
                 inputProps={{ max: currentDate }} 
              value={updatedExhibit.exhibitDate || ""}
              onChange={(e) =>
                handleExhibitChange("exhibitDate", e.target.value)
              }
              fullWidth
              margin="normal"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Investigator First Name"
              value={updatedExhibit.investigatorFName || ""}
              onChange={(e) =>
                handleExhibitChange("investigatorFName", e.target.value)
              }
              fullWidth
              margin="normal"
            />
            <TextField
              label="Investigator Middle Name"
              value={updatedExhibit.investigatorMName || ""}
              onChange={(e) =>
                handleExhibitChange("investigatorMName", e.target.value)
              }
              fullWidth
              margin="normal"
            />
            <TextField
              label="Investigator Last Name"
              value={updatedExhibit.investigatorLName || ""}
              onChange={(e) =>
                handleExhibitChange("investigatorLName", e.target.value)
              }
              fullWidth
              margin="normal"
            />
            <TextField
              label="Receiver First Name"
              value={updatedExhibit.receiverFName || ""}
              onChange={(e) =>
                handleExhibitChange("receiverFName", e.target.value)
              }
              fullWidth
              margin="normal"
            />
            <TextField
              label="Receiver Middle Name"
              value={updatedExhibit.receiverMName || ""}
              onChange={(e) =>
                handleExhibitChange("receiverMName", e.target.value)
              }
              fullWidth
              margin="normal"
            />
            <TextField
              label="Receiver Last Name"
              value={updatedExhibit.receiverLName || ""}
              onChange={(e) =>
                handleExhibitChange("receiverLName", e.target.value)
              }
              fullWidth
              margin="normal"
            />
            <TextField
              label="Description"
              value={updatedExhibit.description || ""}
              onChange={(e) =>
                handleExhibitChange("description", e.target.value)
              }
              fullWidth
              margin="normal"
              multiline
              rows={1}
            />
          </Box>

          <Box
            sx={{ display: "flex", justifyContent: "flex-end", mt: 2, gap: 1 }}
          >
            <Button
              // variant="outlined"
              startIcon={<Cancel />}
              onClick={handleCloseUpdateModal}
              sx={{ mr: 1 ,  backgroundColor: "error.main",
                color:"white"}}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              startIcon={<Save />}
              onClick={saveExhibitUpdates}
              sx={{ background: "#12314d", color: "#e8cd89" }}
            >
              Save Changes
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Update Child Exhibit Modal */}
      <Modal
        open={openChildUpdateModal}
        onClose={handleCloseChildUpdateModal}
        aria-labelledby="update-child-modal"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "60%",
            transform: "translate(-50%, -50%)",
            width: "80%",
            maxWidth: 600,
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
            borderRadius: 3,
          }}
        >
          <Typography variant="h5" color="#12314d" align="center" gutterBottom>
            <strong>Update Child Exhibit</strong>
          </Typography>

          {currentChild && (
            <Box
              sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
            >
              <TextField
                label="Suspect First Name"
                value={updatedChild.suspectFName || ""}
                onChange={(e) =>
                  handleChildChange("suspectFName", e.target.value)
                }
                fullWidth
                margin="normal"
              />
              <TextField
                label="Suspect Middle Name"
                value={updatedChild.suspectMName || ""}
                onChange={(e) =>
                  handleChildChange("suspectMName", e.target.value)
                }
                fullWidth
                margin="normal"
              />
              <TextField
                label="Suspect Last Name"
                value={updatedChild.suspectLName || ""}
                onChange={(e) =>
                  handleChildChange("suspectLName", e.target.value)
                }
                fullWidth
                margin="normal"
              />

              <FormControl fullWidth margin="normal">
                <InputLabel>Exhibit Type</InputLabel>
                <Select
                  value={updatedChild.catDesc || ""}
                  onChange={(e) => {
                    handleChildChange("catDesc", e.target.value as string);
                    // Reset unit when category changes
                    if (e.target.value !== "Money") {
                      handleChildChange("unit", "");
                    }
                  }}
                  label="Exhibit Type"
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.description}>
                      {category.description}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth margin="normal">
                <InputLabel>Item Name</InputLabel>
                <Select
                  value={updatedChild.itemname || ""}
                  onChange={(e) => {
                    handleChildChange("itemname", e.target.value as string);
                    // If category is Money, set unit to itemname
                    if (updatedChild.catDesc === "Money") {
                      handleChildChange("unit", e.target.value as string);
                    }
                  }}
                  label="Item Name"
                >
                  {itemNames.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Received Amount"
                type="number"
                value={updatedChild.receivedAmount || ""}
                onChange={(e) =>
                  handleChildChange("receivedAmount", e.target.value)
                }
                fullWidth
                margin="normal"
              />

              <FormControl fullWidth margin="normal">
                <InputLabel>Unit</InputLabel>
                <Select
                  value={updatedChild.unit || ""}
                  onChange={(e) =>
                    handleChildChange("unit", e.target.value as string)
                  }
                  label="Unit"
                  disabled={updatedChild.catDesc === "Money"}
                >
                  {updatedChild.catDesc === "Money" ? (
                    <MenuItem value={updatedChild.itemname || ""}>
                      {updatedChild.itemname || ""}
                    </MenuItem>
                  ) : (
                    unitOptions.map((unit) => (
                      <MenuItem key={unit.value} value={unit.value}>
                        {unit.label}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
              <TextField
                label="Status"
                value={updatedChild.status || ""}
                onChange={(e) => handleChildChange("status", e.target.value)}
                fullWidth
                margin="normal"
              />
            </Box>
          )}
          <TextField
            label="Description"
            value={updatedChild.description || ""}
            onChange={(e) => handleChildChange("description", e.target.value)}
            fullWidth
            margin="normal"
            multiline
            rows={2}
          />

          <Box
            sx={{ display: "flex", justifyContent: "flex-end", mt: 2, gap: 1 }}
          >
            <Button
              // variant="outlined"
              startIcon={<Cancel />}
              onClick={handleCloseChildUpdateModal}
              sx={{ mr: 1,
                 backgroundColor: "error.main",
                color:"white",
               }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              startIcon={<Save />}
              onClick={saveChildUpdates}
              sx={{ background: "#12314d", color: "#e8cd89" }}
            >
              Save Changes
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Delete Exhibit Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
      >
        <DialogTitle>Delete Exhibit</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this exhibit? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button
            onClick={confirmDeleteExhibit}
            color="error"
            startIcon={<Delete />}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Child Exhibit Confirmation Dialog */}
      <Dialog
        open={openChildDeleteDialog}
        onClose={() => setOpenChildDeleteDialog(false)}
      >
        <DialogTitle>Delete Child Exhibit</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this child exhibit? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenChildDeleteDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={confirmDeleteChild}
            color="error"
            startIcon={<Delete />}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ExhibitDetail;
