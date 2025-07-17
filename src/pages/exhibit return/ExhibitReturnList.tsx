import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../components/dataTable/dataTable.scss";
import axios from "axios";
import {
  Button,
  CardContent,
  Typography,
  CircularProgress,
  Box,
  Modal,
  List,
  
} from "@mui/material";
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import { Exhibit } from "../../services/ExhibitReturnService";
import { Exhibits } from "../../services/ExhibitServices";
import "./return.scss";
const ExhibitReturnList: React.FC = () => {
  const navigate = useNavigate();
  const [exhibits, setExhibits] = useState<Exhibit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [selectedExhibitId, setSelectedExhibitId] = useState<string | null>(null);

  useEffect(() => {
    const fetchExhibits = async () => {
      try {
        const token = localStorage.getItem('token')
        const response: any = await axios.get(
          `http://localhost:9191/adminuser/exhibits/all`,{
            headers: {
              'Authorization': `Bearer ${token}`,
            }
          }
        );

        const data = response.data?.data || [];
        const filteredRequests = data.filter(
          (request: Exhibits) =>
            request.status === "Active" ||
            request.status === "Partially Returned"
        );

        setExhibits(filteredRequests);
      } catch (error) {
        console.error("Error fetching exhibits:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExhibits();
  }, []);

  const handleNavigate = (type: string, returnType: string) => {
    if (selectedExhibitId) {
      navigate(`/${type}-return`, { state: { exhibitId: selectedExhibitId, returnType } });
      handleCloseModal();
    }
  };
  const handleOpenModal = (exhibitId: string) => {
    setSelectedExhibitId(exhibitId);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedExhibitId(null);
  };

  // const handleNavigate = (returnType: string, type: string) => {
  //   if (selectedExhibitId) {
  //     navigate(`/${type}-return`, { state: { exhibitId: selectedExhibitId, returnType } });
  //     handleCloseModal();
  //   }
  // };
  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 50 },
    { field: 'registrationNumber', headerName: 'Registration #', width: 100 },
    { field: 'receiptNo', headerName: 'Receipt #', width: 80 },
    { field: 'receiverFullName', headerName: 'Receiver Full Name', width: 180, valueGetter: (_value, row) =>
        `${row.receiverFName} ${row.receiverMName || ''} ${row.receiverLName}`,
    },
    { field: 'investigatorFullName', headerName: 'Investigator Full Name', width: 180, 
      valueGetter: (_value, row) => `${row.investigatorFName} ${row.investigatorMName || ''} ${row.investigatorLName}` },
    { field: 'description', headerName: 'Description', width: 200 },
    { field: 'exhibitDate', headerName: 'Exhibit Date', width: 100 },    
    {
      field: 'status',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <span
          style={{
            padding: "4px 8px",
            borderRadius: "12px",
            fontSize: "0.75rem",
            backgroundColor:
              params.value === "Accepted"
                ? "#d1e7dd"
                : params.value === "Fully Returned"
                ? "#cfe2ff"
                : params.value === "Partially Returned"
                ? "#fff3cd"
                : "#f8d7da",
            color:
              params.value === "Accepted"
                ? "#0f5132"
                : params.value === "Fully Returned"
                ? "#1e7e34"
                : params.value === "Partially Returned"
                ? "#856404"
                : "#721c24",
          }}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      renderCell: (params) => (
        <Button
          size="small"
          sx={{
            color:'#e8cd89',
            bgcolor:'#12314d'
          }}
          onClick={() => handleOpenModal(params.row.id)}
          disabled={params.row.status === "Fully Returned"}
          variant={
            params.row.status === "Fully Returned"
              ? "outlined"
              : "contained"
          }
        >
          Return
        </Button>
      ),
    },
  ];

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <CircularProgress />
        <Typography variant="body1" sx={{ marginLeft: 2 }}>
          Loading exhibits...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{       
        color: "#12314d",
        fontWeight: "normal",
        backgroundColor: "background.default",
        padding: 1,
        borderRadius:3
      }}
    >
      <Typography variant="h5" textAlign="center">
        UnReturned Exhibit
      </Typography>
      <CardContent>
        <div style={{ height: 400, width: '100%' }}>
          <DataGrid
            className="dataGrid"
            rows={exhibits}
            columns={[...columns]}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 10,
                },
              },
            }}
            slots={{ toolbar: GridToolbar }}
            slotProps={{
              toolbar: {
                showQuickFilter: true,
                quickFilterProps: { debounceMs: 500 },
              },
            }}
            pageSizeOptions={[5, 10]}
            disableRowSelectionOnClick
            disableColumnFilter
            disableDensitySelector
            disableColumnSelector
          />
        </div>
      </CardContent>

      {/* Modal for selecting organization type */}
      <Modal open={openModal} onClose={handleCloseModal}>
        <Box sx={{ 
          position: 'absolute', 
          top: '50%', 
          left: '50%', 
          transform: 'translate(-50%, -50%)', 
          bgcolor: 'background.paper', 
          boxShadow: 24, 
          p: 4, 
          borderRadius:3
        }}>
          <Typography variant="h6" component="h2" color="#12314d">
          For whom you want to return this exhibit
          </Typography>
          <List sx={{display:'flex',justifyContent:'space-between',padding:2, mt:3}}>
            <Button sx={{bgcolor:'#12314d',color:'#e8cd89'}} onClick={() => handleNavigate('government','Government')}>
            Governmental 
            </Button>
            <Button sx={{bgcolor:'#12314d',color:'#e8cd89'}} onClick={() => handleNavigate('private','Individual')}>
              Private 
            </Button>
          </List>
        </Box>
      </Modal>
    </Box>
  );
};

export default ExhibitReturnList;




