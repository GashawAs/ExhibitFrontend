import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Button,
  Typography,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  TextField,
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  Download,
  Print,
  Search,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { DataGrid, GridColDef, GridToolbar } from "@mui/x-data-grid";
import jsPDF from "jspdf";
import "jspdf-autotable";
import moment from "moment";
import { Exhibits, getAllExhibits } from "../../services/ExhibitServices";

const ExhibitReport2: React.FC = () => {
  const [exhibits, setExhibits] = useState<Exhibits[]>([]);
  const [filteredExhibits, setFilteredExhibits] = useState<Exhibits[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState("all");
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchExhibits = async () => {
      setIsLoading(true);
      try {
        const data = await getAllExhibits();
        if (Array.isArray(data)) {
          setExhibits(data);
          setFilteredExhibits(data);
        } else {
          console.error("Unexpected data format received.");
        }
      } catch (error) {
        console.error("Failed to load exhibits:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchExhibits();

    
  }, []);
  

  // Apply filters whenever search term or date range changes
  useEffect(() => {
    let result = exhibits;

    // Apply search term filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(
        (exhibit) =>
          exhibit.registrationNumber?.toLowerCase().includes(searchLower) ||
          exhibit.receiverFName?.toLowerCase().includes(searchLower) ||
          exhibit.receiverLName?.toLowerCase().includes(searchLower) ||
          exhibit.investigatorFName?.toLowerCase().includes(searchLower) ||
          exhibit.investigatorLName?.toLowerCase().includes(searchLower) ||
          exhibit.description?.toLowerCase().includes(searchLower) ||
          exhibit.status?.toLowerCase().includes(searchLower)
      );
    }

    // Apply date range filter
    if (dateRange !== "all") {
      const now = moment();
      result = result.filter((exhibit) => {
        const exhibitDate = moment(exhibit.exhibitDate);

        switch (dateRange) {
          case "month":
            return exhibitDate.isSame(now, "month");
          case "sixmonths":
            return exhibitDate.isAfter(now.subtract(6, "months"));
          case "year":
            return exhibitDate.isSame(now, "year");
          default:
            return true;
        }
      });
    }

    setFilteredExhibits(result);
  }, [searchTerm, dateRange, exhibits]);

  const handleDetailClick = (id: string) => {
    navigate(`/exhibits/${id}`);
  };

  // Generate PDF report
  const generatePDF = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString();

    // Title
    doc.setFontSize(18);
    doc.text(`Exhibits Report`, 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated on: ${date}`, 14, 22);

    // Filter information
    doc.setFontSize(12);
    doc.text(`Date Range: ${getDateRangeLabel()}`, 14, 32);
    doc.text(`Total Exhibits: ${filteredExhibits.length}`, 14, 40);

    // Table data
    const tableData = filteredExhibits.map((exhibit) => [
      exhibit.id,
      exhibit.registrationNumber,
      `${exhibit.receiverFName} ${exhibit.receiverMName || ""} ${
        exhibit.receiverLName
      }`,
      `${exhibit.investigatorFName} ${exhibit.investigatorMName || ""} ${
        exhibit.investigatorLName
      }`,
      exhibit.description,
      moment(exhibit.exhibitDate).format("YYYY-MM-DD"),
      exhibit.status,
    ]);

    // @ts-ignore
    doc.autoTable({
      startY: 45,
      head: [
        [
          "ID",
          "Reg #",
          "Receiver",
          "Investigator",
          "Description",
          "Date",
          "Status",
        ],
      ],
      body: tableData,
      theme: "grid",
      headStyles: { fillColor: [18, 49, 77] },
    });

    doc.save(`exhibits-report-${date}.pdf`);
  };

  // Print report
  const printReport = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Exhibits Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #12314d; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #12314d; color: white; text-align: left; padding: 8px; }
            td { padding: 8px; border: 1px solid #ddd; }
            .header { display: flex; justify-content: space-between; margin-bottom: 20px; }
            .filter-info { background-color: #f5f5f5; padding: 10px; border-radius: 5px; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Exhibits Report</h1>           
          </div>
          
          <div class="filter-info">
            <p><strong>Filters Applied:</strong></p>
            <p>Date Range: ${getDateRangeLabel()}</p>
            <p>Search Term: ${searchTerm || "None"}</p>
            <p>Total Exhibits: ${filteredExhibits.length}</p>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Reg #</th>
                <th>Receiver</th>
                <th>Investigator</th>
                <th>Description</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredExhibits
                .map(
                  (exhibit) => `
                <tr>
                  <td>${exhibit.id}</td>
                  <td>${exhibit.registrationNumber}</td>
                  <td>${exhibit.receiverFName} ${exhibit.receiverMName || ""} ${
                    exhibit.receiverLName
                  }</td>
                  <td>${exhibit.investigatorFName} ${
                    exhibit.investigatorMName || ""
                  } ${exhibit.investigatorLName}</td>
                  <td>${exhibit.description}</td>
                  <td>${moment(exhibit.exhibitDate).format("YYYY-MM-DD")}</td>
                  <td>
                    <span style="
                      padding: 4px 8px;
                      border-radius: 12px;
                      font-size: 0.75rem;
                      background-color: ${getStatusColor(exhibit.status).bg};
                      color: ${getStatusColor(exhibit.status).text};
                    ">
                      ${exhibit.status}
                    </span>
                  </td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </body>
         <p>Generated on: ${new Date().toLocaleDateString()}</p>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // Get status color for printing
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Accepted":
        return { bg: "#d1e7dd", text: "#0f5132" };
      case "Fully Returned":
        return { bg: "#cfe2ff", text: "#1e7e34" };
      case "Partially Returned":
        return { bg: "#fff3cd", text: "#856404" };
      default:
        return { bg: "#f8d7da", text: "#721c24" };
    }
  };

  // Get label for date range
  const getDateRangeLabel = () => {
    switch (dateRange) {
      case "month":
        return "Current Month";
      case "sixmonths":
        return "Last 6 Months";
      case "year":
        return "Current Year";
      default:
        return "All Dates";
    }
  };

  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 90 },
    { field: "registrationNumber", headerName: "Registration #", width: 150 },
    {
      field: "receiverFullName",
      headerName: "Receiver Name",
      width: 150,
      valueGetter: (_value, row) =>
        `${row.receiverFName} ${row.receiverMName || ""} ${row.receiverLName}`,
    },
    {
      field: "investigatorFullName",
      headerName: "Investigator Name",
      width: 150,
      valueGetter: (_value, row) =>
        `${row.investigatorFName} ${row.investigatorMName || ""} ${
          row.investigatorLName
        }`,
    },
    { field: "description", headerName: "Description", width: 180 },
    { field: "exhibitDate", headerName: "Exhibit Date", width: 150 },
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
            // backgroundColor:
            //   params.value === "Accepted"
            //     ? "#d1e7dd"
            //     : params.value === "Fully Returned"
            //     ? "#cfe2ff"
            //     : params.value === "Partially Returned"
            //     ? "#fff3cd"
            //     : "#f8d7da",
            // color:
            //   params.value === "Accepted"
            //     ? "#0f5132"
            //     : params.value === "Fully Returned"
            //     ? "#1e7e34"
            //     : params.value === "Partially Returned"
            //     ? "#856404"
            //     : "#721c24",
          }}
        >
          {params.value}
        </span>
      ),
    },
  ];

  const actionColumn = {
    field: "actions",
    headerName: "Actions",
    width: 150,
    renderCell: (params: { row: { id: string } }) => (
      <Button
        variant="outlined"
        size="small"
        sx={{ bgcolor: "#12314d", color: "#e8cd89" }}
        startIcon={<VisibilityIcon />}
        onClick={() => handleDetailClick(params.row.id)}
      >
        Details
      </Button>
    ),
  };

  return (
    <Box sx={{ bgcolor: "#f5f5f5", padding: 1, borderRadius: 3, boxShadow: 2 }}>
      <Typography variant="h5" textAlign="center" color="#12314d">
        <strong>Exhibit Report</strong>
      </Typography>

      {/* Filter Controls */}
      <CardContent>
        <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search Exhibits"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <FormControl fullWidth>
              <InputLabel>Date Range</InputLabel>
              <Select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as string)}
                label="Date Range"
              >
                <MenuItem value="all">All Dates</MenuItem>
                <MenuItem value="month">Current Month</MenuItem>
                <MenuItem value="sixmonths">Last 6 Months</MenuItem>
                <MenuItem value="year">Current Year</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={3} sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={generatePDF}
              fullWidth
              sx={{ background: "#12314d", color: "#e8cd89" }}
            >
              PDF
            </Button>
            <Button
              variant="contained"
              startIcon={<Print />}
              onClick={printReport}
              fullWidth
              sx={{ background: "#2e7d32", color: "white" }}
            >
              Print
            </Button>
          </Grid>
          <Grid item xs={12} md={2}>
            <Typography variant="body2" sx={{ textAlign: "center" }}>
              Showing: {filteredExhibits.length} exhibits
            </Typography>
          </Grid>
        </Grid>

        <div style={{ height: 400, width: "100%" }}>
          <DataGrid
            className="dataGrid"
            rows={filteredExhibits}
            columns={[...columns, actionColumn]}
            loading={isLoading}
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
                showQuickFilter: false,
              },
            }}
            pageSizeOptions={[5, 10]}
            disableRowSelectionOnClick
          />
        </div>
      </CardContent>
    </Box>
  );
};

export default ExhibitReport2;
