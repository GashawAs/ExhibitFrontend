// TrustReport.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  InputAdornment,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Chip,
} from "@mui/material";
import { Download, Print, Search, Clear } from "@mui/icons-material";
import { DataGrid, GridColDef, GridToolbar } from "@mui/x-data-grid";
import moment from "moment";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from "/police.png";
import {
  ExhibitTrust,
  getAllTrustExhibits,
} from "../../services/TrustService";

const TrustReports: React.FC = () => {
  const [trusts, setTrusts] = useState<ExhibitTrust[]>([]);
  const [filteredTrusts, setFilteredTrusts] = useState<ExhibitTrust[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [error, setError] = useState("");
  const [logoBase64, setLogoBase64] = useState<string | null>(null);

  // const [selectedOffice, setSelectedOffice] = useState("");
  // const [offices, setOffices] = useState<string[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateRange, setDateRange] = useState("all");
  // const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const convertLogoToBase64 = async () => {
      try {
        const response = await fetch(logo);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          setLogoBase64(reader.result as string);
        };
        reader.readAsDataURL(blob);
      } catch (error) {
        console.error("Failed to load logo:", error);
      }
    };

    convertLogoToBase64();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const data = await getAllTrustExhibits();
        setTrusts(data);
        setFilteredTrusts(data);
      } catch (err) {
        setError("Failed to fetch trust exhibits.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = trusts;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.ownerFname?.toLowerCase().includes(term) ||
          t.ownerLname?.toLowerCase().includes(term) ||
          t.registrationNumber?.toLowerCase().includes(term) ||
          t.itemName?.toLowerCase().includes(term) ||
          t.investigationOffice?.toLowerCase().includes(term) ||
          t.status?.toLowerCase().includes(term)
      );
    }
    if (statusFilter) {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }
    //  if (selectedOffice) {
    //   filtered = filtered.filter((tru) => tru.investigationOffice === selectedOffice);
    // }
    setFilteredTrusts(filtered);
  }, [trusts, searchTerm, statusFilter]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setDateRange("all");
    // setSelectedOffice("");
  };

  const getDateRangeLabel = () => {
    switch (dateRange) {
      case "Current Month":
        return "Current Month";
      case "sixmonths":
        return "Last 6 Months";
      case "Current Year":
        return "Current Year";
      default:
        return "All Dates";
    }
  };

  const generatePDF = async () => {
    setIsGeneratingReport(true);
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // Add logo to PDF
      if (logo) {
        const img = new Image();
        img.src = logo;
        await new Promise((resolve) => {
          img.onload = resolve;
        });

        // Add logo (adjust dimensions as needed)
        doc.addImage(img, "PNG", 15, 10, 30, 15);
      }

      doc.setFont("helvetica");
      doc.setFontSize(18);
      doc.setTextColor("#1a3e6e");
      doc.text("Registered Trust Report", 105, 20, { align: "center" });

      // Date stamp
      doc.setFontSize(10);
      doc.setTextColor("#666");
      doc.text(
        `Generated on: ${new Date().toLocaleDateString()}`,
        doc.internal.pageSize.getWidth() - 15,
        15,
        { align: "right" }
      );

      // Page number
      let pageCount = 1;
      const addPageNumber = (currentPage: number) => {
        doc.setFontSize(10);
        doc.setTextColor("#666");
        doc.text(
          `Page ${currentPage}`,
          doc.internal.pageSize.getWidth() / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: "center" }
        );
      };

      // Filters section
      let yPosition = 30;
      const activeFilters = [];
      if (searchTerm) activeFilters.push(`Search: "${searchTerm}"`);
      if (dateRange !== "all")
        activeFilters.push(`Date: ${getDateRangeLabel()}`);
      // if (selectedOffice) activeFilters.push(`Invest Office: ${selectedOffice}`);

      if (activeFilters.length > 0) {
        doc.setDrawColor(197, 217, 241);
        doc.setFillColor(240, 247, 255);
        doc.rect(14, yPosition, doc.internal.pageSize.width - 28, 15, "FD");

        doc.setFontSize(12);
        doc.setTextColor("#2c5e92");
        doc.text("Filters Applied:", 20, yPosition + 8);

        let tagX = 20;
        let tagY = yPosition + 12;
        activeFilters.forEach((tag) => {
          const tagWidth = doc.getStringUnitWidth(tag) * 4 + 8;
          if (tagX + tagWidth > doc.internal.pageSize.width - 20) {
            tagX = 20;
            tagY += 10;
          }

          doc.setDrawColor(197, 217, 241);
          doc.setFillColor(225, 236, 247);
          doc.roundedRect(tagX, tagY, tagWidth, 6, 3, 3, "FD");
          doc.setTextColor("#2c5e92");
          doc.setFontSize(10);
          doc.text(tag, tagX + 4, tagY + 4);
          tagX += tagWidth + 6;
        });

        yPosition = tagY + 10;
      }

      // Total requests count
      doc.setFontSize(12);
      doc.setTextColor("#000");
      doc.text(`Total Requests: ${filteredTrusts.length}`, 14, yPosition + 8);
      yPosition += 18;

      // Requests table
      const tableData = filteredTrusts.map((tru) => [
        tru.id,
        `${tru.ownerFname} ${tru.ownerLname}`,
        tru.investigationOffice || "-",
        tru.itemName || "-",
        tru.itemId || "-",
        tru.itemAmount || "-",
        tru.registrationNumber || "-",
        moment(tru.registeredDate).format("YYYY-MM-DD"),
        tru.status || "-",
        tru.description || "-",
      ]);

      autoTable(doc, {
        startY: yPosition,
        head: [
          [
            "ID",
            "Owner Name",
            "invest Office",
            "Investigation Office",
            "Item Name",
            "Item ID",
            "Item Amount",
            "Reg Date",
            "Status",
            "Description",
          ],
        ],
        body: tableData,
        theme: "grid",
        styles: {
          fontSize: 9,
          cellPadding: 2,
          font: "helvetica",
          textColor: "#333",
          lineColor: [224, 224, 224],
          lineWidth: 0.5,
        },
        headStyles: {
          fillColor: [44, 94, 146],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        margin: { top: 5 },
        didDrawPage: (data) => {
          // Add footer with page number to each page
          addPageNumber(pageCount);
          pageCount++;
        },
      });

      // Save PDF
      const fileName = `exhibit-requests-${moment().format(
        "YYYYMMDD-HHmmss"
      )}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error("Error generating PDF:", error);
      setError("Failed to generate report. Please try again.");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const printReport = () => {
    const printWindow = window.open("_blank");
    if (!printWindow) return;

    printWindow.document.write(`
<html>
  <head>
  <h2 style="font-family: Arial, sans-serif; text-align: center;">Ethiopian Federal Police</h2>
    <style>
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      body {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        color: #333;
        line-height: 1.4;
        padding: 15px 20px;
      }
      .report-header {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-bottom: 10px;
        border-bottom: 2px solid #2c5e92;
        margin-bottom: 15px;
      }
      .header-content {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        margin-bottom: 10px;
      }
      .logo {
        height: 60px;
        margin-right: 20px;
      }
      .title-container {
        text-align: center;
      }
      h1 {
        color: #1a3e6e;
        font-size: 24px;
        margin-bottom: 3px;
      }
      .report-info {
        display: flex;
        justify-content: space-between;
        width: 100%;
        font-size: 12px;
        color: #666;
      }
      .filters-section {
        background: #f0f7ff;
        border: 1px solid #c5d9f1;
        border-radius: 4px;
        padding: 10px 15px;
        margin-bottom: 15px;
        font-size: 14px;
      }
      .filter-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 6px 0 10px;
      }
      .filter-tag {
        background: #e1ecf7;
        color: #2c5e92;
        padding: 3px 10px;
        border-radius: 12px;
        font-size: 12px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 10px;
        font-size: 12px;
      }
      th {
        background-color: #2c5e92;
        color: white;
        text-align: left;
        padding: 8px;
      }
      td {
        padding: 8px;
        border: 1px solid #ddd;
      }
      tr:nth-child(even) {
        background-color: #f8fafc;
      }
      .footer {
        margin-top: 20px;
        padding-top: 10px;
        border-top: 1px solid #eee;
        font-size: 10px;
        color: #666;
        text-align: center;
      }     
         .page-number {
        position: fixed;
        bottom: 10px;
        right: 20px;
        font-size: 12px;
        color: #666;
      }
      @media print {
      @page {
          margin: 10mm 12mm 15mm;
          @bottom-right {
            content: "Page " counter(page) " of " counter(pages);
            font-size: 10pt;
            color: #666;
          }
        body {
          padding: 0;
          font-size: 12pt;
        }
        .no-print {
          display: none;
        }
      }
    </style>
  </head>
  <body>
    <div class="report-header">
        ${logo ? `<img src="${logo}" class="logo" alt="Company Logo">` : ""}
          <h1>Registured Trust Report</h1>
        Generated On: ${new Date().toLocaleDateString()}
    </div>
    
    <div class="filters-section">
      <p><strong>Filters Applied:</strong></p>
      <div class="filter-tags">      
        ${
          searchTerm
            ? `<span class="filter-tag">Search: "${searchTerm}"</span>`
            : ""
        }        
        ${
          dateRange
            ? `<span class="filter-tag">Date Range: "${dateRange}"</span>`
            : ""
        }
        ${
          statusFilter
            ? `<span class="filter-tag">Status: "${statusFilter}"</span>`
            : ""
        }
      </div>
      <p>Total Requests: ${filteredTrusts.length}</p>
    </div>
    
    <table>
      <thead>
        <tr>
          <th>Trust ID</th>
          <th>Owner Name</th>
          <th>Invest Office</th>
          <th>Item Name</th>
          <th>Item Id</th>
          <th>Item Amount</th>
          <th>Reg Number</th>
          <th>Reg Date</th>
          <th>Status</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        ${filteredTrusts
          .map(
            (tru) => `
          <tr>
            <td>${tru.id}</td>
            <td>${tru.ownerFname} ${tru.ownerLname || "-"}</td>
            <td>${tru.investigationOffice || "-"}</td>
            <td>${tru.itemName || "-"}</td> 
            <td>${tru.itemId || "-"}</td>           
            <td>${tru.itemAmount || "-"}</td>
            <td>${tru.registrationNumber || "-"}</td>
            <td>${moment(tru.registeredDate).format("YYYY-MM-DD")}</td>
            <td>${tru.status || "-"}</td>            
            <td>${tru.description || "-"}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>    
    <script>
      setTimeout(() => {
        window.print();
        window.close();
      }, 500);
    </script>
  </body>
</html>
`);
  };

  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 80 },
    {
      field: "ownerFullName",
      headerName: "Owner Name",
      width: 150,
      valueGetter: (_val, row) => `${row.ownerFname} ${row.ownerLname}`,
    },
    { field: "registrationNumber", headerName: "Reg #", width: 100 },
    { field: "investigationOffice", headerName: "Office", width: 100 },
    { field: "itemName", headerName: "Item Name", width: 130 },
    { field: "itemId", headerName: "Item ID", width: 100 },
    { field: "itemAmount", headerName: "Amount", width: 110 },
    { field: "status", headerName: "Status", width: 100 },
    { field: "registeredDate", headerName: "Date", width: 120 },
    { field: "description", headerName: "Description", width: 140 },
  ];

  return (
    <Box
      sx={{
        bgcolor: "#f5f5f5",
        padding: 1,
        borderRadius: 3,
      }}
    >
      <Typography variant="h5" color="#12314d" align="center" sx={{ mb: 2 }}>
        <strong>Registered Trust Report</strong>
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          mb: 2,
          p: 2,
          bgcolor: "white",
          borderRadius: 2,
          boxShadow: 1,
        }}
      >
        <TextField
          fullWidth
          label="Search Requests"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ flex: "1 1 100px" }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        {/* <FormControl sx={{ flex: "1 1 150px" }}>
          <InputLabel>Investigation Office</InputLabel>
          <Select
            value={selectedOffice}
            onChange={(e) => setSelectedOffice(e.target.value as string)}
            label="Investigation Office"
          >
            <MenuItem value="">All Offices</MenuItem>
            {offices.map((office, index) => (
              <MenuItem key={index} value={office}>
                {office}
              </MenuItem>
            ))}
          </Select>
        </FormControl> */}

        <FormControl fullWidth sx={{ flex: "1 1 100px" }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: 100 }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="Returned">Returned</MenuItem>
            <MenuItem value="Not Returned">Not Returned</MenuItem>
          </Select>
        </FormControl>
        <FormControl fullWidth sx={{ flex: "1 1 100px" }}>
          <InputLabel>Date Range</InputLabel>
          <Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as string)}
            label="Date Range"
          >
            <MenuItem value="all">All Dates</MenuItem>
            <MenuItem value="Current Month">Current Month</MenuItem>
            <MenuItem value="sixmonths">Last 6 Months</MenuItem>
            <MenuItem value="Current Year">Current Year</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={generatePDF}
            disabled={isGeneratingReport}
            sx={{
              bgcolor: "#12314d",
              color: "#e8cd89",
              "&:hover": { bgcolor: "#0a1f33" },
            }}
          >
            {isGeneratingReport ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "PDF"
            )}
          </Button>
          <Button
            variant="contained"
            startIcon={<Print />}
            onClick={printReport}
            sx={{
              bgcolor: "#2e7d32",
              color: "white",
              "&:hover": { bgcolor: "#1b5e20" },
            }}
          >
            Print
          </Button>
          <Button
            variant="outlined"
            startIcon={<Clear />}
            onClick={handleClearFilters}
            sx={{
              borderColor: "#12314d",
              color: "#12314d",
              "&:hover": { borderColor: "#0a1f33" },
            }}
          >
            Clear
          </Button>
        </Box>
      </Box>

      {(searchTerm || dateRange !== "all" || statusFilter) && (
        <Box sx={{ mb: 2, display: "flex", flexWrap: "wrap", gap: 1 }}>
          {searchTerm && (
            <Chip
              label={`Search: "${searchTerm}"`}
              onDelete={() => setSearchTerm("")}
              sx={{ backgroundColor: "#e0e0e0" }}
            />
          )}
          {dateRange !== "all" && (
            <Chip
              label={`Date: ${getDateRangeLabel()}`}
              onDelete={() => setDateRange("all")}
              sx={{ backgroundColor: "#e0e0e0" }}
            />
          )}

          {statusFilter && (
            <Chip
              label={`Status: ${statusFilter}`}
              onDelete={() => setStatusFilter("")}
              sx={{ backgroundColor: "#e0e0e0" }}
            />
          )}
        </Box>
      )}

      <Typography
        variant="body2"
        sx={{
          textAlign: "right",
          mb: 1,
          color: "#666",
          fontWeight: "medium",
        }}
      >
        Showing: {filteredTrusts.length} trusts
      </Typography>

      <DataGrid
        rows={filteredTrusts}
        columns={columns}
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
        disableColumnFilter
        disableDensitySelector
        disableColumnSelector
        sx={{
              fontFamily: "'Inter', sans-serif",
              "& .MuiDataGrid-columnHeaders": {
                fontWeight: 600,
                 fontSize:"14px" ,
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
    </Box>
  );
};

export default TrustReports;
