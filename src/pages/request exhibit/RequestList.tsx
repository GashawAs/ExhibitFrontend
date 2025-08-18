import { useState, useEffect } from "react";
import { Button, TextField, Modal, Box, Typography, Chip } from "@mui/material";
import DataTable from "../../components/dataTable/DataTable";
import { GridColDef } from "@mui/x-data-grid";
import {
  deleteRequest,
  ExhibitRequest,
  getAllRequests,
  updateRequest,
} from "../../services/RequestServices";
import notify from "../../components/notification/notify";

const columns: GridColDef[] = [
  { field: "id", headerName: "ID", width: 100 },
  { field: "description", headerName: "Description", width: 150 },
  { field: "dailyRef", headerName: "Daily Ref", width: 150 },
  { field: "cr", headerName: "CR/NO", width: 150 },
  {
    field: "investigationOffice",
    headerName: "Investigation Office",
    width: 150,
  },
  { field: "requestDate", headerName: "Request Date", width: 150 },
  {
    field: "status",
    headerName: "Status",
    width: 120,
    renderCell: (params) => (
      <span
        style={{
          padding: "4px 8px",
          borderRadius: "12px",
          fontSize: "0.75rem",
          backgroundColor: "#cfe2ff",
        }}
      >
        {params.value}
      </span>
    ),
  },
];

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

const RequestList = () => {
  const [requests, setRequests] = useState<ExhibitRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<ExhibitRequest | null>(
    null
  );
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await getAllRequests();
      setRequests(data);
      // notify.success("Data fetch from Successfuly");
    } catch (error) {
      console.error("Failed to fetch requests", error);
      notify.error("Failed to fetch requests");
    }
  };

  const handleEdit = (request: ExhibitRequest) => {
    setSelectedRequest(request);
    setOpen(true);
  };

  const handleUpdate = async () => {
    if (selectedRequest) {
      try {
        await updateRequest(selectedRequest.id, selectedRequest);
        setOpen(false);
        notify.success("The Request Success fully updated");
        fetchRequests();
      } catch (error) {
        console.error("Error updating request", error);
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteRequest(id);
      setRequests(requests.filter((req) => req.id !== id)); // Remove deleted request without full reload
    } catch (error) {
      console.error("Error deleting request", error);
    }
  };

  return (
    <Box
      sx={{
        bgcolor: "#f5f5f5",
        padding: 1,
        borderRadius: 3,
      }}
    >
      <Typography variant="h5" color="#12314d" align="center">
        All Exhibit Requests
      </Typography>
      <DataTable
        columns={columns}
        rows={requests}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      {/* Edit Request Modal */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box sx={modalStyle}>
          <Typography variant="h5" color="#12314d" component="h2" gutterBottom>
            <strong>Edit Exhibit Request</strong>
          </Typography>
          <TextField
            label="Description"
            fullWidth
            margin="dense"
            value={selectedRequest?.description || ""}
            onChange={(e) =>
              setSelectedRequest({
                ...selectedRequest!,
                description: e.target.value,
              })
            }
            required
          />
          <TextField
            label="Daily Ref"
            fullWidth
            margin="dense"
            value={selectedRequest?.dailyRef || ""}
            onChange={(e) =>
              setSelectedRequest({
                ...selectedRequest!,
                dailyRef: e.target.value,
              })
            }
            required
          />
          <TextField
            label="CR/NO"
            fullWidth
            margin="dense"
            value={selectedRequest?.cr || ""}
            onChange={(e) =>
              setSelectedRequest({ ...selectedRequest!, cr: e.target.value })
            }
            required
          />
          <TextField
            label="Investigation Office"
            fullWidth
            margin="dense"
            value={selectedRequest?.investigationOffice || ""}
            onChange={(e) =>
              setSelectedRequest({
                ...selectedRequest!,
                investigationOffice: e.target.value,
              })
            }
            required
          />
          <TextField
            label="Request Date"
            type="date"
            fullWidth
            margin="dense"
            value={selectedRequest?.requestDate || ""}
            onChange={(e) =>
              setSelectedRequest({
                ...selectedRequest!,
                requestDate: e.target.value,
              })
            }
            required
          />
          <Box 
        sx={{
          padding: "4px 8px",
          borderRadius: "12px",
          fontSize: "0.5rem",
          backgroundColor: "#cfe2ff",
        }}
      
          >
            <Button
              onClick={() => setOpen(false)}
              sx={{
                backgroundColor: "#ff4444",
                color: "white",
                mr: 1,
                "&:hover": { backgroundColor: "#cc0000" },
              }}
            >
              Cancel
            </Button>
            <Button
              sx={{ bgcolor: "#12314d", color: "#e8cd89" }}
              onClick={handleUpdate}
              variant="contained"
            >
              Update
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default RequestList;
