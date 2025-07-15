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
    { field: 'id', headerName: 'ID', width: 90 },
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
  ];

  const actionColumn = {
    field: 'actions',
    headerName: 'Actions',
    width: 150,
    renderCell: (params: { row: { id: string; }; }) => (
      <Button
        variant="outlined"
        size="small"
      sx={{bgcolor:"#12314d",color:"#e8cd89"}}
        startIcon={<VisibilityIcon />}
        onClick={() => handleDetailClick(params.row.id)}
      >
        Details
      </Button>
    ),
  };

  return (
  
    <Box
    sx={{       
   bgcolor: '#f5f5f5', padding:1, borderRadius: 3, boxShadow: 2
    }}
  >
    <Typography variant="h4" textAlign='center'  color='#12314d' >
    <strong>  All Exhibit</strong>
    </Typography>
      <CardContent>
        <div style={{ height: 400, width: '100%' }}>
        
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
      />
        </div>
      </CardContent>
  </Box>
  );
};

export default ExhibitList;