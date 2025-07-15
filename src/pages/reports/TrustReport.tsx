import React, { useEffect, useState } from "react";
import { TextField, MenuItem, Button, Typography } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import "./report.scss";
interface ExhibitTrust {
  id: string;
  description: string;
  registeredDate: string; // Assuming the date is returned as a string in "yyyy-MM-dd" format
  investigationOffice: string;
  ownerFname: string;
  ownerLname: string;
  registrationNumber: string;
  status: string;
  itemAmount: string;
  itemName: string;
  itemId: string;
}
const TrustReport: React.FC = () => {
  const [status, setStatus] = useState<string>("");
  const [date1, setDate1] = useState<string>("");
  const [date2, setDate2] = useState<string>("");
  const [optReport, setOptReport] = useState<string>("single");
  const [sql, setSql] = useState("");
  const [allData, setAllData] = useState<ExhibitTrust[]>([]);
  const [filteredData, setFilteredData] = useState<ExhibitTrust[]>([]);

  // Fetch all data when the component mounts
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`http://localhost:9191/admin/trusts/all`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error response:", errorText);
          throw new Error("Network response was not OK");
        }
        const result = await response.json();
        setAllData(result.data); // Assuming the response structure has a 'data' field
        setFilteredData(result.data); // Initialize filtered data with all data
      } catch (error) {
        console.error("Error fetching data:", error);
        alert("Failed to fetch data. Please try again later.");
      }
    };
    fetchAllData();
  }, []);
  const handleFetchData = () => {
    if (!validateDates()) {
      alert("Date From must be less than or equal to Date To");
      return;
    }
    // Filter data based on the selected criteria
    const filtered = allData.filter((item) => {
      const matchesStatus = status ? item.status === status : true;
      const matchesDate1 = date1
        ? new Date(item.registeredDate) >= new Date(date1)
        : true;
      const matchesDate2 = date2
        ? new Date(item.registeredDate) <= new Date(date2)
        : true;
      return matchesStatus && matchesDate1 && matchesDate2;
      return matchesDate1 && matchesDate2;
    });
    setFilteredData(filtered);
  };
  const validateDates = () => {
    return !(date1 && date2 && new Date(date1) >= new Date(date2));
  };
  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 90 },
    { field: "description", headerName: "Description", width: 200 },
    { field: "registeredDate", headerName: "Registered Date", width: 150 },
    {
      field: "investigationOffice",
      headerName: "Investigation Office",
      width: 200,
    },
    { field: "ownerFname", headerName: "OwnerFname", width: 150 },
    { field: "ownerLname", headerName: "Owner Lname", width: 150 },
    { field: "itemAmount", headerName: "Item Amount", width: 200 },
    { field: "itemId", headerName: "Item Id", width: 150 },
    { field: "status", headerName: "Status", width: 200 },
    { field: "itemName", headerName: "Item Name", width: 150 },
    {
      field: "registrationNumber",
      headerName: "Registration Number",
      width: 150,
    },
  ];
  const handleSave = async () => {
    if (!validateDates()) {
      alert("Date From must be less than or equal to Date To");
      return;
    }
    try {
      const endpoint = "generateReportWithTrustStatus";

      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:9191/admin/${endpoint}?status=${status}&date1=${date1}&date2=${date2}`,
        {
          method: "GET",
          headers: {
            Accept: "application/pdf",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error("Failed to generate report");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.setAttribute("href", url);
      a.setAttribute("download", "report.pdf"); // Set the desired file name
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading report:", error);
      alert("Failed to download report. Please try again later.");
    }
  };
  return (
    <div>
      
<Typography variant="h5" color='#12314d'>Trust Report</Typography>
      <form
        style={{
          display: "flex",
          alignItems: "center",
          gap: "20px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}
      >
        {/* Status Dropdown */}
        <TextField
          select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ minWidth: 150 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Returned">Returned</MenuItem>
          <MenuItem value="Not Returned">NotReturned</MenuItem>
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
        <Button variant="contained" onClick={handleFetchData} sx={{ 
            backgroundColor: '#12314d',
            color: '#e8cd89',           
          }}>
          Show
        </Button>
        <Button variant="contained" sx={{ 
            backgroundColor: '#12314d',
            color: '#e8cd89',           
          }} onClick={handleSave}>
          Download Report
        </Button>
      </form>
      <div style={{ height: 400, width: "90%" }}>
        <DataGrid
          rows={filteredData}
          columns={columns}
          pageSize={5}
          sx={{
            backgroundColor: "white",
            "& .MuiDataGrid-cell": {
              backgroundColor: "white",
            },
            "& .MuiDataGrid-headerCell": {
              backgroundColor: "white",
            },
          }}
        />
      </div>
    </div>
  );
};
export default TrustReport;
