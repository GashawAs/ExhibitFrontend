 
import React, { useEffect, useState } from 'react';
import { TextField, MenuItem, Button, FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, Box, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import './report.scss'
import { TrustReturn } from '../../services/TrustReturnService';



const TrustReturnReport: React.FC = () => {
  const [status, setStatus] = useState<string>("");
  const [date1, setDate1] = useState<string>("");
  const [date2, setDate2] = useState<string>("");
  const[optReport,seOptReport]=useState<string>("single");
  const [sql,setSql]=useState("");
  const [allData, setAllData] = useState<TrustReturn[]>([]);
  const [filteredData, setFilteredData] = useState<TrustReturn[]>([]);

  // Fetch all data when the component mounts
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        
           const token = localStorage.getItem("token");
        const response = await fetch(`http://localhost:9191/admin/trustReturn/all`,{
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Error response:', errorText);
          throw new Error('Network response was not OK');
        }
        const result = await response.json();
        setAllData(result.data); // Assuming the response structure has a 'data' field
        setFilteredData(result.data); // Initialize filtered data with all data
      } catch (error) {
        console.error('Error fetching data:', error);
        alert('Failed to fetch data. Please try again later.');
      }
    };
    fetchAllData();
  }, []);
  const handleFetchData = () => {
    if (!validateDates()) {
      alert('Date From must be less than or equal to Date To');
      return;
    }
    // Filter data based on the selected criteria
    const filtered = allData.filter(item => {
      const matchesStatus = status ? item.status === status : true;
      const matchesDate1 = date1 ? new Date(item.returnedDate) >= new Date(date1) : true;
      const matchesDate2 = date2 ? new Date(item.returnedDate) <= new Date(date2) : true;
      return matchesStatus && matchesDate1 && matchesDate2;
    });
    setFilteredData(filtered);
  };
  const validateDates = () => {
    return !(date1 && date2 && new Date(date1) >= new Date(date2));
  };
  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 50 },
    { field: "receiverFirstName", headerName: "Receiver First Name", width: 100 },
    { field: "receiverLastName", headerName: "Receiver Last Name", width: 100 },
    { field: "registrationNumber", headerName: "Registration Number", width: 100 },
    // { field: "investigationOffice", headerName: "Investigation Office", width: 100 },
    { field: "itemName", headerName: "Item Name", width: 100 },
    { field: "itemId", headerName: "Item ID", width: 100 },
    { field: "itemAmount", headerName: "Returned Amount", width: 100 },
    { field: "status", headerName: "Status", width: 100 },
    { field: "description", headerName: "Description", width: 150 },
    { field: "returnedDate", headerName: "Returned Date", width: 150 },
    // { field: "trustExhibitId", headerName: "Trust Exhibit Id", width: 150 },
  ];
  const handleSave = async () => {
    if (!validateDates()) {
      alert('Date From must be less than or equal to Date To');
      return;
    }
    try {
      const endpoint = 'generateReportwithTrustReturnStatus';
    
           const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:9191/admin/${endpoint}?status=${status}&date1=${date1}&date2=${date2}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/pdf',
          'Authorization': `Bearer ${token}`
        },
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error('Failed to generate report');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.setAttribute('download', 'report.pdf'); // Set the desired file name
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Failed to download report. Please try again later.');
    }
  };
  return (
<Box sx={{
      minHeight: "80vh",
      bgcolor: "#f5f5f5",
      padding: 1,
      borderRadius: 3,
    }}> 

<Typography variant="h5" color='#12314d' align="center"> Trust Return Report</Typography>
    <div style={{ position: 'relative', padding: '20px' }}>
     <form style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
  {/* Status Dropdown */}
  <TextField
    select
    label="Status"
    value={status}
    onChange={(e) => setStatus(e.target.value)}
    style={{ minWidth: 150 }}
  >
    <MenuItem value="">All</MenuItem>
    <MenuItem value="Active">Active</MenuItem>
    <MenuItem value="Returned">Returned</MenuItem>
    <MenuItem value="Pending">Pending</MenuItem>
  </TextField>

  {/* Date Fields */}
  <TextField
    label="Date 1"
    type="date"
    onKeyDown={(e) => e.preventDefault()}
    InputLabelProps={{ shrink: true }}
    value={date1}
    onChange={(e) => setDate1(e.target.value)}
    required
  />
  <TextField
    label="Date 2"
    type="date"
    onKeyDown={(e) => e.preventDefault()}
    InputLabelProps={{ shrink: true }}
    value={date2}
    onChange={(e) => setDate2(e.target.value)}
    required
  />

  <Button variant="contained" onClick={handleFetchData}  sx={{ 
            backgroundColor: '#12314d',
            color: '#e8cd89',           
          }}>
    Show
  </Button>
  <Button variant="contained" onClick={handleSave}  sx={{ 
            backgroundColor: '#12314d',
            color: '#e8cd89',           
          }}>
    Download Report
  </Button>
</form>
      <div style={{ height: 400, width: '100%' }}>       
        <DataGrid      
          rows={filteredData}
          columns={columns}
          pageSize={5}
          sx={{
            backgroundColor: 'white',
            '& .MuiDataGrid-cell': {
              backgroundColor: 'white',
            },
            '& .MuiDataGrid-headerCell': {
              backgroundColor: 'white',
            },
          }}
        />
      </div>
    </div>  
    </Box>
  );
};

export default TrustReturnReport;