import { useState, useEffect } from "react";
import { Button, TextField, Modal, Box, Typography } from "@mui/material";
import DataTable from "../../components/dataTable/DataTable";
import { GridColDef } from "@mui/x-data-grid"; // Import the correct types
import { useLocation } from "react-router-dom";
import {
  deleteReturn,
  getAllTrustReturn,
  TrustReturn,
  updateTrustExhibit,
} from "../../services/TrustReturnService";

const columns: GridColDef[] = [
  { field: "id", headerName: "ID", width: 50 },
  {
    field: "receiverFullName",
    headerName: "Receiver Name",
    width: 150,
    valueGetter: (_value, row) =>
      `${row.receiverFirstName}  ${row.receiverLastName}`,
  },
  {
    field: "registrationNumber",
    headerName: "Registration Number",
    width: 100,
  },
  { field: "itemName", headerName: "Item Name", width: 100 },
  { field: "itemId", headerName: "Item ID", width: 50 },
  { field: "itemAmount", headerName: "Item Amount", width: 50 },
  { field: "status", headerName: "Status", width: 100 },
  { field: "description", headerName: "Description", width: 150 },
  { field: "returnedDate", headerName: "Returned Date", width: 150 },
];

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 800, // Adjust width as needed
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

const TrustReturnList = () => {
  const location = useLocation();
  const editedData = location.state?.editedData;
  const [requests, setRequests] = useState<TrustReturn[]>([]);
  const [selectedReturns, setSelectedReturns] = useState<TrustReturn | null>(
    null
  );
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    if (editedData) {
      setRequests((prev) =>
        prev.map((req) => (req.id === editedData.id ? editedData : req))
      );
    }
  }, [editedData]);

  const fetchRequests = async () => {
    try {
      const data = await getAllTrustReturn();
      setRequests(data);
    } catch (error) {
      console.error("Failed to fetch requests", error);
    }
  };

  const handleEdit = (request: TrustReturn) => {
    setSelectedReturns(request);
    setOpen(true);
  };

  const handleUpdate = async () => {
    if (selectedReturns) {
      try {
        await updateTrustExhibit(selectedReturns.id, selectedReturns);
        setOpen(false);
        fetchRequests();
      } catch (error) {
        console.error("Error updating request", error);
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteReturn(id);
      setRequests(requests.filter((req) => req.id !== id));
    } catch (error) {
      console.error("Error deleting request", error);
    }
  };

  return (
    <div className="request-list">
      <Typography variant="h5" align="center" sx={{ color: "#12314d" }}>
        trust Return
      </Typography>
      <DataTable
        slug="request"
        columns={columns}
        rows={requests}
        onDelete={handleDelete}
        onEdit={handleEdit}
        pageSize={5}
      />
      {/* Edit Request Modal */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={modalStyle}>
          <Typography
            variant="h6"
            component="h2"
            gutterBottom
            sx={{ color: "#12314d" }}
          >
            Edit Trust Return
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ flex: 1, padding: 1 }}>
              <TextField
                label="Receiver First Name"
                fullWidth
                margin="dense"
                value={selectedReturns?.receiverFirstName || ""}
                onChange={(e) =>
                  setSelectedReturns({
                    ...selectedReturns!,
                    receiverFirstName: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Receiver Last Name"
                fullWidth
                margin="dense"
                value={selectedReturns?.receiverLastName || ""}
                onChange={(e) =>
                  setSelectedReturns({
                    ...selectedReturns!,
                    receiverLastName: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Registration Number"
                fullWidth
                margin="dense"
                value={selectedReturns?.registrationNumber || ""}
                onChange={(e) =>
                  setSelectedReturns({
                    ...selectedReturns!,
                    registrationNumber: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Item Name"
                fullWidth
                margin="dense"
                value={selectedReturns?.itemName || ""}
                onChange={(e) =>
                  setSelectedReturns({
                    ...selectedReturns!,
                    itemName: e.target.value,
                  })
                }
                required
              />
            </Box>
            <Box sx={{ flex: 1, padding: 1 }}>
              <TextField
                label="Item ID"
                fullWidth
                margin="dense"
                value={selectedReturns?.itemId || ""}
                onChange={(e) =>
                  setSelectedReturns({
                    ...selectedReturns!,
                    itemId: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Item Amount"
                fullWidth
                margin="dense"
                value={selectedReturns?.itemAmount || ""}
                onChange={(e) =>
                  setSelectedReturns({
                    ...selectedReturns!,
                    itemAmount: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Status"
                fullWidth
                margin="dense"
                disabled
                value={selectedReturns?.status || ""}
                onChange={(e) =>
                  setSelectedReturns({
                    ...selectedReturns!,
                    status: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Returned Date"
                type="date"
                fullWidth
                margin="dense"
                InputLabelProps={{
                  shrink: true,
                }}
                value={selectedReturns?.returnedDate || ""}
                onChange={(e) =>
                  setSelectedReturns({
                    ...selectedReturns!,
                    returnedDate: e.target.value,
                  })
                }
                required
              />
            </Box>
          </Box>
          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button
              onClick={() => setOpen(false)}
              variant="outlined" // Outlined variant for box-type appearance
              color="secondary"
              sx={{ backgroundColor: "error.main",
                color:"white",
                mr: 1, // Margin right for spacing
                borderWidth: 2, // Thicker border (optional)
                "&:hover": {
                  borderWidth: 2, // Maintain border width on hover
                },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              variant="contained"
              sx={{
                backgroundColor: "#12314d",
                color: "#ffffff",
                "&:hover": {
                  backgroundColor: "#0f2a4d",
                },
              }}
            >
              Update
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default TrustReturnList;
