import React, { useEffect, useState } from "react";
import {
  TextField,
  MenuItem,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  Box,
  Typography,
} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import "./report.scss";

interface ExhibitData {
  id: number;
  description: string;
  registrationNumber: string; // Assuming the date is returned as a string in "yyyy-MM-dd" format
  receiptNo: string;
  investigationOffice: string;
  exhibitDate: string;
  status: string;
}
const ExhibitReport: React.FC = () => {
  const [status, setStatus] = useState<string>("");
  const [date1, setDate1] = useState<string>("");
  const [date2, setDate2] = useState<string>("");
  const [optReport, seOptReport] = useState<string>("single");
  const [sql, setSql] = useState("");
  // const [allData, setAllData] = useState<ExhibitRequest[]>([]);
  const [allData, setAllData] = useState<ExhibitData[]>([]);
  //const [filteredData, setFilteredData] = useState<ExhibitRequest[]>([]);
  const [filteredData, setFilteredData] = useState<ExhibitData[]>([]);

  // Fetch all data when the component mounts
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `http://localhost:9191/adminuser/exhibits/all`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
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
  const handleShowData = () => {
    if (!validateDates()) {
      alert("Date From must be less than or equal to Date To");
      return;
    }
    // Filter data based on the selected criteria
    const filtered = allData.filter((item) => {
      const matchesStatus = status ? item.status === status : true;
      const matchesDate1 = date1
        ? new Date(item.exhibitDate) >= new Date(date1)
        : true;
      const matchesDate2 = date2
        ? new Date(item.exhibitDate) <= new Date(date2)
        : true;
      return matchesStatus && matchesDate1 && matchesDate2;
    });
    setFilteredData(filtered);
  };
  const validateDates = () => {
    return !(date1 && date2 && new Date(date1) >= new Date(date2));
  };
  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 90 },
    { field: "description", headerName: "Description", width: 200 },
    { field: "exhibitDate", headerName: "Exhibit Date", width: 150 },
    {
      field: "registrationNumber",
      headerName: "RegistrationNumber No",
      width: 200,
    },
    { field: "receiptNo", headerName: "receiptNo", width: 150 },
    { field: "status", headerName: "Status", width: 150 },
  ];
  const handlePrint = async () => {
    if (!validateDates()) {
      alert("Date From must be less than or equal to Date To");
      return;
    }
    try {
      const endpoint =
        optReport === "single"
          ? "generateReportExhibitStatus"
          : "generateReportExhibitStatusGroup";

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
    <Box
      sx={{
        minHeight: "80vh",
        bgcolor: "#f5f5f5",
        padding: 2,
        borderRadius: 5,
      }}
    >
      <div style={{ position: "relative", padding: "20px" }}>
        <Typography variant="h5" color="#12314d" align="center">
          Exhibit Report
        </Typography>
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
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Partially Returned">Partially Returned</MenuItem>
            <MenuItem value="Fully Returned">Fully Returned</MenuItem>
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

          {/* Radio Buttons */}
          <RadioGroup
            row
            value={optReport}
            onChange={(e) => seOptReport(e.target.value)}
            style={{ display: "flex" }}
          >
            <FormControlLabel
              value="single"
              control={<Radio />}
              label="Single Reports"
            />
            <FormControlLabel
              value="group"
              control={<Radio />}
              label="Group Report"
            />
          </RadioGroup>

          {/* Buttons */}
          <Button
            variant="contained"
            sx={{
              backgroundColor: "#12314d",
              color: "#e8cd89",
            }}
            onClick={handleShowData}
          >
            Show
          </Button>
          <Button
            variant="contained"
            sx={{
              backgroundColor: "#12314d",
              color: "#e8cd89",
            }}
            onClick={handlePrint}
          >
            Download Report
          </Button>
        </form>
        <div style={{ height: 400, width: "100%" }}>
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
    </Box>
  );
};

export default ExhibitReport;
