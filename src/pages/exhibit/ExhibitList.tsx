import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Typography,
  CardContent,
} from '@mui/material';
import { Visibility as VisibilityIcon } from '@mui/icons-material';
import { Exhibits, getAllExhibits } from '../../services/ExhibitServices';
import { useNavigate } from 'react-router-dom';
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';

const ExhibitList: React.FC = () => {
  const [exhibits, setExhibits] = useState<Exhibits[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchExhibits = async () => {
      setIsLoading(true);
      try {
        const data = await getAllExhibits();
        if (Array.isArray(data)) {
          setExhibits(data);
        } else {
          console.error('Unexpected data format received.');
        }
      } catch (error) {
        console.error('Failed to load exhibits:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExhibits();
  }, []);

  const handleDetailClick = (id: string) => {
    navigate(`/exhibits/${id}`); // Navigate to the ExhibitDetails page
  };
 
  const columns :GridColDef[]= [
    { field: 'id', headerName: 'ID', width: 60 },
    { field: 'registrationNumber', headerName: 'Registration #', width: 150 },
    { field: 'receiverFullName', headerName: 'Receiver Name', width: 150, valueGetter: (_value, row) =>
        `${row.receiverFName} ${row.receiverMName || ''} ${row.receiverLName}`,
    },
    { field: 'investigatorFullName', headerName: 'Investigator Name', width: 150, 
      valueGetter: (_value, row) => `${row.investigatorFName} ${row.investigatorMName || ''} ${row.investigatorLName}` },
  
    {
      field: 'description',
      headerName: 'Description',
      width: 180,
      
    },
    {
      field: 'exhibitDate',
      headerName: 'Exhibit Date',
      width: 150,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <span
          style={{
            padding: "4px 8px",
            borderRadius: "12px",
            fontSize: "0.75rem",
            backgroundColor:"#cfe2ff",
              
          }}
        >
          {params.value}
        </span>
      ),
    },
  ];

  const actionColumn = {
    field: 'actions',
    headerName: 'Actions',
    width: 120,
    renderCell: (params: { row: { id: string; }; }) => (
      <Button
        variant="outlined"
        size="small"
      sx={{bgcolor:"#12314d",color:"#e8cd89",fontSize:"0.6rem"}}
        startIcon={<VisibilityIcon sx={{ fontSize: "1.6rem" }}/>}
        onClick={() => handleDetailClick(params.row.id)} 
      >
        Detail
      </Button>
    ),
  };

  return (
  
    <Box
    sx={{ 
   bgcolor: '#f5f5f5', padding:1, borderRadius: 3, boxShadow: 2
    }}
  >
    <Typography variant="h5" textAlign='center'  color='#12314d' >
    <strong>  All Exhibit</strong>
    </Typography>
      <CardContent>
        <div style={{ height: "100%", width: '100%' }}>
        
          <DataGrid
        className="dataGrid"
        rows={exhibits}
        columns={[...columns, actionColumn]}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 5,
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
        sx={{         
              fontFamily: "'Inter', sans-serif",
              "& .MuiDataGrid-columnHeaders": { 
                fontSize:"14px" ,             
                fontWeight: 600,
              },
              "& .MuiDataGrid-cell": {
                border: "none",
                padding: "12px 16px",
                fontSize: "0.875rem",
                color: "#475569",
                "&:focus": { outline: "none" },
              },
              "& .MuiDataGrid-iconButtonContainer": {
                display: "none",
              },
              "& .MuiDataGrid-columnSeparator": {
                display: "none",
              },
            }}
      />
        </div>
      </CardContent>
  </Box>
  );
};

export default ExhibitList;