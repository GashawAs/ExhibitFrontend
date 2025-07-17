import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardHeader,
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
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { Update, Delete, Save, Cancel } from "@mui/icons-material";
import axios from "axios";
import {
  ExhibitReturn,
  ExhibitReturnChild,
} from "../../services/ExhibitReturnService";
import notify from "../../components/notification/notify";

const ExhibitReturnDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [returns, setReturns] = useState<ExhibitReturn | null>(null);
  const [ExhibitReturnChilds, setExhibitReturnChilds] = useState<
    ExhibitReturnChild[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openUpdateModal, setOpenUpdateModal] = useState(false);
  const [openChildUpdateModal, setOpenChildUpdateModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openChildDeleteDialog, setOpenChildDeleteDialog] = useState(false);
  const currentDate = new Date().toISOString().split("T")[0];
  const [currentChild, setCurrentChild] = useState<ExhibitReturnChild | null>(
    null
  );
  const [updatedReturn, setUpdatedReturn] = useState<Partial<ExhibitReturn>>(
    {}
  );
  const [updatedChildReturn, setUpdatedChildReturn] = useState<
    Partial<ExhibitReturnChild>
  >({});
  const [categories, setCategories] = useState<any[]>([]);
  const [itemNames, setItemNames] = useState<any[]>([]);

  // Return type options
  const returnTypes = ["Government", "Private"];

  useEffect(() => {
    if (!id) return;

    const fetchReturns = async (): Promise<void> => {
      try {
        const token = localStorage.getItem("token");
        setLoading(true);
        setError(null);

        // Fetch return data
        const response = await axios.get<{
          data: ExhibitReturn;
        }>(`http://localhost:9191/adminuser/exhibitReturn/${id}/return`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setReturns(response.data.data);
        setUpdatedReturn(response.data.data);

        // Fetch child returns
        const childResponse = await axios.get<{
          data: ExhibitReturnChild[];
        }>(`http://localhost:9191/adminuser/returnChild/${id}/byreturn`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setExhibitReturnChilds(
          Array.isArray(childResponse.data?.data) ? childResponse.data.data : []
        );

        // Fetch categories
        const categoriesResponse: any = await axios.get(
          "http://localhost:9191/adminuser/category/all",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setCategories(categoriesResponse.data.data || []);
      } catch (err) {
        console.error("Error fetching exhibit return details:", err);
        setError("Failed to load exhibit return details.");
      } finally {
        setLoading(false);
      }
    };

    fetchReturns();
  }, [id]);

  // Fetch item names when category changes
  useEffect(() => {
    const fetchItemNames = async () => {
      if (!updatedChildReturn.catDesc) return;

      try {
        const token = localStorage.getItem("token");
        const selectedCategory = categories.find(
          (cat) => cat.description === updatedChildReturn.catDesc
        );
        if (!selectedCategory) return;

        const response: any = await axios.get(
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
  }, [updatedChildReturn.catDesc, categories]);

  const handleUpdateExhibitReturn = () => {
    setOpenUpdateModal(true);
  };

  const handleCloseUpdateModal = () => {
    setOpenUpdateModal(false);
  };

  const handleChildUpdate = (child: ExhibitReturnChild) => {
    setCurrentChild(child);
    setUpdatedChildReturn(child);
    setOpenChildUpdateModal(true);
  };

  const handleCloseChildUpdateModal = () => {
    setOpenChildUpdateModal(false);
    setCurrentChild(null);
    setUpdatedChildReturn({});
  };

  const handleReturnChange = (field: keyof ExhibitReturn, value: string) => {
    setUpdatedReturn((prev) => ({ ...prev, [field]: value }));
  };

  const handleChildReturnChange = (
    field: keyof ExhibitReturnChild,
    value: string
  ) => {
    setUpdatedChildReturn((prev) => ({ ...prev, [field]: value }));
  };

  const saveReturnUpdates = async () => {
    if (!returns || !updatedReturn) return;

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:9191/adminuser/exhibitReturn/${returns.id}/update`,
        updatedReturn,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      notify.success("Exhibit Return successfully Updated");
      setReturns((prev) => ({ ...prev, ...updatedReturn } as ExhibitReturn));
      setOpenUpdateModal(false);
    } catch (err) {
      console.error("Error updating exhibit return:", err);
      setError("Failed to update exhibit return.");
    }
  };

  const saveChildReturnUpdates = async () => {
    if (!currentChild || !updatedChildReturn) return;

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:9191/adminuser/returnChild/${currentChild.id}/updateChild`,
        updatedChildReturn,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      notify.success("Return Child successfully Updated");
      setExhibitReturnChilds((prev) =>
        prev.map((child) =>
          child.id === currentChild.id
            ? ({ ...child, ...updatedChildReturn } as ExhibitReturnChild)
            : child
        )
      );
      setOpenChildUpdateModal(false);
    } catch (err) {
      console.error("Error updating child return:", err);
      setError("Failed to update child return.");
    }
  };

  const handleDeleteReturn = () => {
    setOpenDeleteDialog(true);
  };

  const handleDeleteChildReturn = (childId: string) => {
    setCurrentChild(ExhibitReturnChilds.find((c) => c.id === childId) || null);
    setOpenChildDeleteDialog(true);
  };

  const confirmDeleteReturn = async () => {
    if (!returns) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:9191/adminuser/exhibitReturn/${returns.id}/delete`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      notify.success("Exhibit Return successfully deleted");
      navigate("/all-exhibit-return");
    } catch (err) {
      console.error("Error deleting exhibit return:", err);
      setError("Failed to delete exhibit return.");
    } finally {
      setOpenDeleteDialog(false);
    }
  };

  const confirmDeleteChildReturn = async () => {
    if (!currentChild) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:9191/adminuser/returnChild/${currentChild.id}/delete`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      notify.success("Return Child successfully deleted");
      setExhibitReturnChilds((prev) =>
        prev.filter((child) => child.id !== currentChild.id)
      );
    } catch (err) {
      console.error("Error deleting child return:", err);
      setError("Failed to delete child return.");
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

  if (!returns) {
    return <Typography sx={{ p: 2 }}>Exhibit return not found.</Typography>;
  }

  return (
    <Box sx={{ maxWidth: 1200, margin: "auto", p: 2 }}>
      <Card variant="outlined" sx={{ boxShadow: 3, borderRadius: 2 }}>
        <CardHeader
          title={
            <Typography
              variant="h5"
              sx={{
                fontWeight: "normal",
                color: "#0c2a4c",
                textAlign: "center",
              }}
            >
              Exhibit Return Details
            </Typography>
          }
          sx={{ borderRadius: "2px 2px 0 0" }}
        />
        <hr />

        <CardContent>
          <Box
            sx={{
              border: 1,
              borderRadius: 2,
              p: 3,
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <Box borderRight={1} mt={3}>
              <Typography variant="body1" paragraph>
                <strong>Return ID:</strong> {returns.id}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Reciever Address:</strong> {returns.address}/{" "}
                {returns.kebele}
              </Typography>
              {/* <Typography variant="body1" paragraph>
                <strong>Reciever Kebelie:</strong>
              </Typography> */}
              <Typography variant="body1" paragraph>
                <strong>Return Type:</strong> {returns.returntype}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Returned Date:</strong>{" "}
                {new Date(returns.returndate).toLocaleDateString()}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Description:</strong> {returns.description}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Status:</strong> {returns.status}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Witness:</strong> {returns.witness}
              </Typography>
            </Box>

            <Box p={3}>
              <Typography variant="body1" paragraph>
                <strong>Returned By:</strong> {returns.returnedby}
              </Typography>

              <Typography variant="body1" paragraph>
                {" "}
              </Typography>

              <Typography variant="body1" paragraph>
                <strong>Receiver Name: </strong>
                {returns.receivername}
              </Typography>

              <Typography variant="body1" paragraph>
                {" "}
                <strong>Phone Number:</strong> {returns.phoneNo}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>is Deligated:</strong> {returns.isdeligated}
              </Typography>

              <Typography variant="body1" paragraph>
                <strong>Deligation Number: </strong>
                {returns.deligationno}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Organization Name: </strong>
                {returns.organizationname}
              </Typography>
              <Typography variant="body1" paragraph>
                <strong>Proffession: </strong>
                {returns.profession}
              </Typography>
              <Box>
                <CardActions sx={{ p: 2, gap: 1 }}>
                  <Button
                    variant="contained"
                    startIcon={<Update />}
                    onClick={handleUpdateExhibitReturn}
                    sx={{
                      background: "#12314d",
                      color: "#e8cd89",
                      fontWeight: "normal",
                      borderRadius: "8px",
                      textTransform: "none",
                    }}
                  >
                    Update Return
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Delete />}
                    onClick={handleDeleteReturn}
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
                    Delete Return
                  </Button>
                </CardActions>
              </Box>
            </Box>
          </Box>

          <Box sx={{ mt: 4 }}>
            <hr />
            {ExhibitReturnChilds.length > 0 ? (
              <Table sx={{ minWidth: 600 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Exhibit Child ID</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Exhibit Type</TableCell>
                    <TableCell>Item Name</TableCell>
                    <TableCell>Item Model</TableCell>
                    <TableCell>Return Amount</TableCell>
                    <TableCell>Motor Number</TableCell>
                    <TableCell>Chassis Number</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ExhibitReturnChilds.map((child) => (
                    <TableRow key={child.id}>
                      <TableCell>{child.id}</TableCell>
                      <TableCell>{child.exhibitChildId}</TableCell>
                      <TableCell>{child.description}</TableCell>
                      <TableCell>{child.catDesc}</TableCell>
                      <TableCell>{child.itemname}</TableCell>
                      <TableCell>{child.itemModel}</TableCell>
                      <TableCell>
                        {child.returnAmount} {child.measurement}
                      </TableCell>
                      <TableCell>{child.motorNumber}</TableCell>
                      <TableCell>{child.chassisNumber}</TableCell>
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
                          onClick={() => handleDeleteChildReturn(child.id)}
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
                No returned exhibits registered yet.
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Update Return Modal */}
      <Modal
        open={openUpdateModal}
        onClose={handleCloseUpdateModal}
        aria-labelledby="update-return-modal"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "80%",
            maxWidth: 800,
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          <Typography variant="h5" gutterBottom align="center" color="#12314d">
            Update Exhibit Return
          </Typography>

          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField
              label="Address"
              value={updatedReturn.address || ""}
              onChange={(e) => handleReturnChange("address", e.target.value)}
              fullWidth
              margin="normal"
            />

            <FormControl fullWidth margin="normal">
              <InputLabel>Return Type</InputLabel>
              <Select
                value={updatedReturn.returntype || ""}
                onChange={(e) =>
                  handleReturnChange("returntype", e.target.value as string)
                }
                label="Return Type"
              >
                {returnTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Return Date"
              type="date"
              inputProps={{ max: currentDate }}
              value={updatedReturn.returndate || ""}
              onChange={(e) => handleReturnChange("returndate", e.target.value)}
              fullWidth
              margin="normal"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Status"
              value={updatedReturn.status || ""}
              onChange={(e) => handleReturnChange("status", e.target.value)}
              fullWidth
              disabled
              margin="normal"
            />
            <TextField
              label="Witness"
              value={updatedReturn.witness || ""}
              onChange={(e) => handleReturnChange("witness", e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Returned By"
              value={updatedReturn.returnedby || ""}
              onChange={(e) => handleReturnChange("returnedby", e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Receiver Name"
              value={updatedReturn.receivername || ""}
              onChange={(e) =>
                handleReturnChange("receivername", e.target.value)
              }
              fullWidth
              margin="normal"
            />
            <TextField
              label="Description"
              value={updatedReturn.description || ""}
              onChange={(e) =>
                handleReturnChange("description", e.target.value)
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
              variant="outlined"
              startIcon={<Cancel />}
              onClick={handleCloseUpdateModal}
              sx={{ mr: 1, backgroundColor: "error.main", color: "white" }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              startIcon={<Save />}
              onClick={saveReturnUpdates}
              sx={{ background: "#12314d", color: "#e8cd89" }}
            >
              Save Changes
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Update Child Return Modal */}
      <Modal
        open={openChildUpdateModal}
        onClose={handleCloseChildUpdateModal}
        aria-labelledby="update-child-return-modal"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "80%",
            maxWidth: 800,
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          <Typography variant="h5" gutterBottom color="#12314d" align="center">
            Update Return Child Exhibit
          </Typography>

          {currentChild && (
            <Box
              sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
            >
              <TextField
                label="Exhibit Child ID"
                value={updatedChildReturn.exhibitChildId || ""}
                onChange={(e) =>
                  handleChildReturnChange("exhibitChildId", e.target.value)
                }
                fullWidth
                margin="normal"
              />

              <FormControl fullWidth margin="normal">
                <InputLabel>Exhibit Type</InputLabel>
                <Select
                  value={updatedChildReturn.catDesc || ""}
                  onChange={(e) =>
                    handleChildReturnChange("catDesc", e.target.value as string)
                  }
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
                  value={updatedChildReturn.itemname || ""}
                  onChange={(e) =>
                    handleChildReturnChange(
                      "itemname",
                      e.target.value as string
                    )
                  }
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
                label="Item Model"
                value={updatedChildReturn.itemModel || ""}
                onChange={(e) =>
                  handleChildReturnChange("itemModel", e.target.value)
                }
                fullWidth
                margin="normal"
              />
              <TextField
                label="Return Amount"
                type="number"
                value={updatedChildReturn.returnAmount || ""}
                onChange={(e) =>
                  handleChildReturnChange("returnAmount", e.target.value)
                }
                fullWidth
                margin="normal"
              />
              <TextField
                label="Unit"
                value={updatedChildReturn.measurement || ""}
                onChange={(e) =>
                  handleChildReturnChange("measurement", e.target.value)
                }
                fullWidth
                disabled
                margin="normal"
              />
              <TextField
                label="Motor Number"
                value={updatedChildReturn.motorNumber || ""}
                onChange={(e) =>
                  handleChildReturnChange("motorNumber", e.target.value)
                }
                fullWidth
                margin="normal"
              />
              <TextField
                label="Chassis Number"
                value={updatedChildReturn.chassisNumber || ""}
                onChange={(e) =>
                  handleChildReturnChange("chassisNumber", e.target.value)
                }
                fullWidth
                margin="normal"
              />
            </Box>
          )}
          <TextField
            label="Description"
            value={updatedChildReturn.description || ""}
            onChange={(e) =>
              handleChildReturnChange("description", e.target.value)
            }
            fullWidth
            margin="normal"
            multiline
            rows={1}
          />

          <Box
            sx={{ display: "flex", justifyContent: "flex-end", mt: 2, gap: 1 }}
          >
            <Button
              // variant="outlined"
              startIcon={<Cancel />}
              onClick={handleCloseChildUpdateModal}
              sx={{ mr: 1, backgroundColor: "error.main", color: "white" }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              startIcon={<Save />}
              onClick={saveChildReturnUpdates}
              sx={{ background: "#12314d", color: "#e8cd89" }}
            >
              Save Changes
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Delete Return Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
      >
        <DialogTitle>Delete Exhibit Return</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this exhibit return? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button
            onClick={confirmDeleteReturn}
            color="error"
            startIcon={<Delete />}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Child Return Confirmation Dialog */}
      <Dialog
        open={openChildDeleteDialog}
        onClose={() => setOpenChildDeleteDialog(false)}
      >
        <DialogTitle>Delete Returned Exhibit</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this returned exhibit? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenChildDeleteDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={confirmDeleteChildReturn}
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

export default ExhibitReturnDetail;
