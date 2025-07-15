import { useState, useEffect } from "react";
import { Button, TextField, Modal, Box, Typography } from "@mui/material";
import DataTable from "../../components/dataTable/DataTable";
import { GridColDef } from "@mui/x-data-grid";
import { useLocation } from "react-router-dom";
import {
  deleteTrust,
  ExhibitTrust,
  getAllTrustExhibits,
  updateTrustExhibit,
} from "../../services/TrustService";

const columns: GridColDef[] = [
  { field: "id", headerName: "ID", width: 50 },

  {
    field: "ownerFullName",
    headerName: "Owner Name",
    width: 150,
    valueGetter: (_value, row) => `${row.ownerFname}  ${row.ownerLname}`,
  },
  { field: "registrationNumber", headerName: "Reg Number", width: 100 },
  { field: "investigationOffice", headerName: "Invest Office", width: 100 },
  { field: "itemName", headerName: "Item Name", width: 100 },
  { field: "itemId", headerName: "Item ID", width: 100 },
  { field: "itemAmount", headerName: "Amount", width: 70 },
  { field: "status", headerName: "Status", width: 110 },
  { field: "description", headerName: "Description", width: 150 },
  { field: "registeredDate", headerName: "Date", width: 100 },
];
const currentDate = new Date().toISOString().split("T")[0]; // Format: YYYY-MM-DD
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

const TrustList = () => {
  const location = useLocation();
  const editedData = location.state?.editedData;
  const [trusts, setTrusts] = useState<ExhibitTrust[]>([]);
  const [selectedTrust, setSelectedTrust] = useState<ExhibitTrust | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetchTruststs();
  }, []);

  useEffect(() => {
    if (editedData) {
      setTrusts((prev) =>
        prev.map((req) => (req.id === editedData.id ? editedData : req))
      );
    }
  }, [editedData]);

  const fetchTruststs = async () => {
    try {
      const data = await getAllTrustExhibits();
      setTrusts(data);
    } catch (error) {
      console.error("Failed to fetch requests", error);
    }
  };

  const handleEdit = (request: ExhibitTrust) => {
    setSelectedTrust(request);
    setOpen(true);
  };

  const handleUpdate = async () => {
    if (selectedTrust) {
      try {
        await updateTrustExhibit(selectedTrust.id, selectedTrust);
        setOpen(false);
        fetchTruststs();
      } catch (error) {
        console.error("Error updating request", error);
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTrust(id);
      setTrusts(trusts.filter((tru) => tru.id !== id));
    } catch (error) {
      console.error("Error deleting request", error);
    }
  };

  return (
    <div className="request-list">
      <Typography variant="h5" align="center" sx={{ color: "#12314d" }}>
        Exhibit Trust
      </Typography>
      <DataTable
        slug="trust"
        columns={columns}
        rows={trusts}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
      {/* Edit Request Modal */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={modalStyle}>
          <Typography
            variant="h5"
            align="center"
            component="h2"
            gutterBottom
            sx={{ color: "#12314d" }}
          >
            Edit Exhibit Trust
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
                label="Description"
                fullWidth
                margin="dense"
                value={selectedTrust?.description || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    description: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Owner First Name"
                fullWidth
                margin="dense"
                value={selectedTrust?.ownerFname || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    ownerFname: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Owner Last Name"
                fullWidth
                margin="dense"
                value={selectedTrust?.ownerLname || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    ownerLname: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Investigation Office"
                fullWidth
                margin="dense"
                value={selectedTrust?.investigationOffice || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    investigationOffice: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Registration Number"
                fullWidth
                margin="dense"
                value={selectedTrust?.registrationNumber || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    registrationNumber: e.target.value,
                  })
                }
                required
              />
            </Box>
            <Box sx={{ flex: 1, padding: 1 }}>
              <TextField
                label="Item Name"
                fullWidth
                margin="dense"
                value={selectedTrust?.itemName || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    itemName: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Item Amount"
                fullWidth
                margin="dense"
                value={selectedTrust?.itemAmount || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    itemAmount: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Status"
                fullWidth
                margin="dense"
                value={selectedTrust?.status || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    status: e.target.value,
                  })
                }
                required
              />
              <TextField
                label="Registered Date"
                type="date"
                inputProps={{ max: currentDate }} // Prevent future dates
                
                fullWidth
                margin="dense"
                value={selectedTrust?.registeredDate || ""}
                onChange={(e) =>
                  setSelectedTrust({
                    ...selectedTrust!,
                    registeredDate: e.target.value,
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
              color="error" // Optional: Change button color (default is "primary")
              sx={{
                backgroundColor: "error.main",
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
                color: "#e8cd89",
                mr: 1, // Margin right for spacing
                borderWidth: 2, // Thicker border (optional)
                "&:hover": {
                  borderWidth: 2, // Maintain border width on hover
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

export default TrustList;
