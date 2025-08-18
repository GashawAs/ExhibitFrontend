import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Typography,
  CardContent,
} from '@mui/material';
import { Visibility as VisibilityIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import { ExhibitReturn, getAllReturnExhibits } from '../../services/ExhibitReturnService';

const ReturnList: React.FC = () => {
  const [returns, setReturns] = useState<ExhibitReturn[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReturns = async () => {
      setIsLoading(true);
      try {
        const data = await getAllReturnExhibits();
        if (Array.isArray(data)) {
          setReturns(data);
        } else {
          console.error('Unexpected data format received.');
        }
      } catch (error) {
        console.error('Failed to load returns:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReturns();
  }, []);

  const handleDetailClick = (id: string) => {
    navigate(`/return-detail/${id}`); // Navigate to the Exhibit Return Details page
  };
 
  // const columns :GridColDef[]= [
  //   { field: 'id', headerName: 'ID', width: 50 },
  //   { field: 'receivername', headerName: 'Recieved By', width: 150 },
  //   // { field: 'receiverFullName', headerName: 'Receiver Name', width: 150, valueGetter: (_value, row) =>
  //   //     `${row.receiverFName} ${row.receiverMName || ''} ${row.receiverLName}`,
  //   // },
  //   // { field: 'investigatorFullName', headerName: 'Investigator Name', width: 150, 
  //   //   valueGetter: (_value, row) => `${row.investigatorFName} ${row.investigatorMName || ''} ${row.investigatorLName}` },
  // {
  //     field: 'returnedby',
  //     headerName: 'Returned By',
  //     width: 130,
  //   },
  //    {
  //     field: 'returntype',
  //     headerName: 'Return Type',
  //     width: 100,
  //   },
  //   {
  //     field: 'description',
  //     headerName: 'Description',
  //     width: 150,
      
  //   },
  //     {
  //     field: 'organizationname',
  //     headerName: 'Organization',
  //     width: 120,
  //     renderCell: (params) => params.value || 'null',
  //   },    
  //     {
  //     field: 'phoneNo',
  //     headerName: 'Phone',
  //     width: 120,
  //   },
  //   {
  //     field: 'returndate',
  //     headerName: 'Return Date',
  //     width: 120,
  //   },

  // ];

  // // const actionColumn = {
  // //   field: 'actions',
  // //   headerName: 'Actions',
  // //   width: 120,
  // //   renderCell: (params: { row: { id: string; }; }) => (
  // //     <Button
  // //       variant="outlined"
  // //       size="small"
  // //     sx={{bgcolor:"#12314d",color:"#e8cd89",fontSize:"0.6rem"}}
  // //       startIcon={<VisibilityIcon sx={{ fontSize: "1.6rem" }}/>}
  // //       onClick={() => handleDetailClick(params.row.id)} 
  // //     >
  // //       Detail
  // //     </Button>
  // //   ),
  // // };
const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 60 },
    {
      field: "receivername",
      headerName: "Receiver Name",
      width: 150,
    },
    {
      field: "returnedby",
      headerName: "Returned By",
      width: 150,
    },
     {
      field: "address",
      headerName: "Address",
      width: 150,
    },
    {
      field: "returntype",
      headerName: "Return Type",
      width: 120,
    },
    {
      field: "returndate",
      headerName: "Return Date",
      width: 120,
    },
    {
      field: "phoneNo",
      headerName: "Phone",
      width: 120,
    },
    
     {
      field: "description",
      headerName: "Description",
      width: 150,
    }    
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
    <strong>  All Exhibit Return</strong>
    </Typography>
      <CardContent>
        <div style={{ height: "auto", width: 'auto%' }}>
        
          <DataGrid
        className="dataGrid"
        rows={returns}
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
                fontWeight: 600,
                fontSize: "14px",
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

export default ReturnList;