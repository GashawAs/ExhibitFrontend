
import "./audit.scss";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  TextField,
  MenuItem,
  Button,
  Box,
  Typography,
} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";

interface LocationState {
  id: string;
}

const AuditReturnChild: React.FC = () => {
  const location = useLocation();
  const state = location.state as LocationState;
  const navigate = useNavigate();

  const [action, setAction] = useState("");
  const [date1, setDate1] = useState("");
  const [date2, setDate2] = useState("");
  const [allData, setAllData] = useState<ReturnChildAudit []>([]);
  const [filteredData, setFilteredData] = useState<ReturnChildAudit[]>([]);

  // Fetch all data when the component mounts
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`http://localhost:9191/admin/auditExhibit/exhibitReturnChild`,{
          headers: {
              'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error("Network response was not OK");
        }
        const result = await response.json();
        setAllData(result.data || []);
        setFilteredData(result.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        alert("Failed to fetch data. Please try again later.");
      }
    };
    fetchAllData();
  }, []);

  const validateDates = () => {
    return !(date1 && date2 && new Date(date1) > new Date(date2));
  };

  const handleShowData = () => {
    if (!validateDates()) {
      alert("Date From must be less than or equal to Date To");
      return;
    }

    const filtered = allData.filter((item) => {
      const matchesAction = action ? item.action === action : true;
      const matchesDate1 = date1 ? new Date(item.actiondate) >= new Date(date1) : true;
      const matchesDate2 = date2 ? new Date(item.actiondate) <= new Date(date2) : true;
      return matchesAction && matchesDate1 && matchesDate2;
    });

    setFilteredData(filtered);
  };

  const handleDetail = async (id: string) => {
    try {
      navigate(`/audit-return-child-detail/${id}`);
     
    } catch (error) {
      console.error("Error in handleDetail:", error);
    }
  };

  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 90 },
    { field: "action", headerName: "Actions", width: 200 },
    { field: "actiondate", headerName: "Action Date", width: 150 },
    { field: "machinename", headerName: "Machine Name", width: 200 },
    { field: "currentuser", headerName: "Current User", width: 150 },
    {
      field: "detailAction",
      headerName: "Detail",
      width: 150,
      renderCell: (params) => (
        <Button
          variant="contained"
          // color="#e8cd89"
          // size="small"
          sx={{ '&:hover': { transform: "scale(1.05)" }, bgcolor: "#12314d",color:'#e8cd89' ,transition: "transform 0.2s" }}
          onClick={() => handleDetail(params.row.id)}
        >
          Detail
        </Button>
      ),
    },
  ];

  return (
    
    <Box sx={{
      minHeight: "80vh",
      bgcolor: "#f5f5f5",
      padding: 2,
      borderRadius: 5,
    }}> 
<Typography variant="h5" color='#12314d' align="center">Return Child</Typography>
    <div style={{ position: 'relative', padding: '10px' }}>
     <form style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
  {/* Status Dropdown */}
  <TextField
    select
    label="Action"
    value={action}
    onChange={(e) => setAction(e.target.value)}
    style={{ minWidth: 150 }}
  >
    <MenuItem value="">All</MenuItem>
    <MenuItem value="INSERT">INSERT</MenuItem>
    <MenuItem value="UPDATE">UPDATE</MenuItem>
    <MenuItem value="DELETE">DELETE</MenuItem>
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

 

  {/* Buttons */}
  <Button variant="contained" sx={{color:'#e8cd89',bgcolor:'#12314d'}}  onClick={handleShowData}>
    Show
  </Button>
 
</form>
      <div style={{ height: 400, width: '100%' }}>       
        <DataGrid      
          rows={filteredData}
          columns={columns}
          pageSize={3}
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

export default AuditReturnChild;

interface ReturnChildAudit {
  exhibit_returnchild_id_new: number;
  chassis_number_new: string;
  description_new: string;
  exhibit_child_id_new: number;
  item_model_new: string;
  measurement_new: string;
  motor_number_new: string;
  return_amount_new: string;
  exhibit_return_id_new: number;
  // Old values
  exhibit_returnchild_id_old: number;
  chassis_number_old: string;
  description_old: string;
  exhibit_child_id_old: number;
  item_model_old: string;
  measurement_old: string;
  motor_number_old: string;
  return_amount_old: string;
  exhibit_return_id_old: number;
  currentuser: string;
  machinename: string;
  action: string;
  actiondate: string;
}