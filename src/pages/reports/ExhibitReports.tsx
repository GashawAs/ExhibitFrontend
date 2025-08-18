import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Typography,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  TextField,
  CircularProgress,
  Alert,
  Chip
} from "@mui/material";
import { Download, Print, Search, Clear } from "@mui/icons-material";
import { DataGrid, GridColDef, GridToolbar } from "@mui/x-data-grid";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import moment from "moment";
import axios from "axios";
import logo from "/police.png";
import { CategoryModel } from "../../services/CategoryService";
import {
  Exhibits,
  ChildExhibit,
  getAllExhibits,
} from "../../services/ExhibitServices";

declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
    lastAutoTable?: {
      finalY: number;
    };
  }
}

interface ExhibitWithChildren extends Exhibits {
  childExhibits: ChildExhibit[];
}

interface Item {
  id: string;
  itemname: string;
  categoryId: string;
}

const ExhibitReports: React.FC = () => {
  const [exhibits, setExhibits] = useState<ExhibitWithChildren[]>([]);
  const [filteredExhibits, setFilteredExhibits] = useState<
    ExhibitWithChildren[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [error, setError] = useState("");
  const [logoBase64, setLogoBase64] = useState<string | null>(null);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<string>("");
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [itemsForSelectedCategory, setItemsForSelectedCategory] = useState<
    Item[]
  >([]);

  // SCSS styles
  const styles = {
    container: {
      bgcolor: "white",
      padding: "3px",
      borderRadius: "12px",
      width: "100%",
    },
    header: {
      color: "#12314d",
      fontSize: "1.8rem",
      display: "flex",
      flexDirection: "column" as const,
      alignItems: "center",
    },
    filterContainer: {
      display: "flex",
      flexWrap: "wrap" as const,
      gap: "8px",
      marginBottom: "8px",
    },
    buttonsContainer: {
      display: "flex",
      gap: "8px",
      flexWrap: "wrap" as const,
    },
    button: {
      download: {
        background: "#12314d",
        border: "none",
        color: "#e8cd89",
        "&:hover": { background: "#1b8d41ff", color: "white" },
      },
      print: {
        background: "#12314d",
        border: "none",
        color: "#e8cd89",
        "&:hover": { background: "#1b8d41ff", color: "white" },
      },
      clear: {
        borderColor: "#12314d",
        color: "#12314d",
        "&:hover": { borderColor: "#0a1f33" },
      },
    },
    grid: {
      height: "auto",
    },
    parentExhibitContainer: {
      backgroundColor: "#f8f9fa",
      padding: "16px",
      borderRadius: "8px",
      marginBottom: "5px",
      boxShadow: "0px 2px 4px rgba(0,0,0,0.05)",
    },
    parentExhibitGrid: {
      marginBottom: "3px",
    },
    parentExhibitField: {
      padding: "3px",
    },
    filterChip: {
      backgroundColor: "#e0e0e0",
      marginRight: "8px",
      marginBottom: "3px",
    },
    countText: {
      textAlign: "right",
      marginBottom: "8px",
      color: "#666",
      fontWeight: "medium",
    },
  };

  // Convert logo to base64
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
    const fetchInitialData = async () => {
      setIsLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("token");

        // Fetch categories
        const categoriesResponse = await axios.get<{ data: CategoryModel[] }>(
          "http://localhost:9191/adminuser/category/all",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const categoryData = categoriesResponse.data.data || [];
        setCategories(categoryData);

        // Fetch parent exhibits
        const parentExhibits = await getAllExhibits();

        // Fetch child exhibits for each parent
        const exhibitsWithChildren = await Promise.all(
          parentExhibits.map(async (exhibit) => {
            try {
              const response = await axios.get<{ data: ChildExhibit[] }>(
                `http://localhost:9191/adminuser/exhibitChild/${exhibit.id}/byexhibit`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );
              return {
                ...exhibit,
                childExhibits: response.data.data || [],
              };
            } catch (err) {
              console.error(
                `Error fetching children for exhibit ${exhibit.id}:`,
                err
              );
              return {
                ...exhibit,
                childExhibits: [],
              };
            }
          })
        );

        setExhibits(exhibitsWithChildren);

        setFilteredExhibits(exhibitsWithChildren);
        console.log("Exhibit date error", exhibitsWithChildren);
      } catch (error) {
        console.error("Failed to load data:", error);
        setError("Failed to load data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      const category = categories.find(
        (cat) => cat.description === selectedCategory
      );
      if (category) {
        console.log("Selected category id:", category.id);
        fetchItemNames(category.id);
      } else {
        console.warn("Category not found for description:", selectedCategory);
        setItemsForSelectedCategory([]);
      }
    } else {
      setItemsForSelectedCategory([]);
    }
    setSelectedItem("");
  }, [selectedCategory, categories]);

  const fetchItemNames = async (categoryId: string) => {
    try {
      console.log("Fetching items for category id:", categoryId);
      const response = await axios.get<{ data: Item[] }>(
        `http://localhost:9191/adminuser/item/${categoryId}`,
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        }
      );
      const items: Item[] = response.data.data || [];
      console.log("Fetched items:", items);
      setItemsForSelectedCategory(items);
    } catch (err) {
      console.error("Error fetching items:", err);
      setError("Failed to load items for this category");
    }
  };

  useEffect(() => {
    let result = exhibits.map((exhibit) => {
      let filteredChildren = [...exhibit.childExhibits];

      // Filter child exhibits by category
      if (selectedCategory) {
        filteredChildren = filteredChildren.filter(
          (child) => child.catDesc === selectedCategory
        );
      }

      // Further filter child exhibits by item
      if (selectedItem) {
        filteredChildren = filteredChildren.filter(
          (child) => child.itemname === selectedItem
        );
      }

      return {
        ...exhibit,
        childExhibits: filteredChildren,
      };
    });

    // Remove parent exhibits that have no matching child exhibits
    result = result.filter((exhibit) => exhibit.childExhibits.length > 0);

    // Search filtering on parent exhibit fields
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(
        (exhibit) =>
          exhibit.id?.toString().toLowerCase().includes(searchLower) ||
          exhibit.registrationNumber?.toLowerCase().includes(searchLower) ||
          exhibit.receiverFName?.toLowerCase().includes(searchLower) ||
          exhibit.receiverLName?.toLowerCase().includes(searchLower) ||
          exhibit.investigatorFName?.toLowerCase().includes(searchLower) ||
          exhibit.investigatorLName?.toLowerCase().includes(searchLower) ||
          exhibit.description?.toLowerCase().includes(searchLower) ||
          exhibit.status?.toLowerCase().includes(searchLower)
      );
    }

    // Date range filtering
    if (dateRange !== "all") {
      const now = moment();
      result = result.filter((exhibit) => {
        const exhibitDate = moment(exhibit.exhibitDate);
        switch (dateRange) {
          case "month":
            return exhibitDate.isSame(now, "month");
          case "sixmonths":
            return exhibitDate.isAfter(moment().subtract(6, "months"));
          case "year":
            return exhibitDate.isSame(now, "year");
          default:
            return true;
        }
      });
    }
    setFilteredExhibits(result);
  }, [searchTerm, dateRange, selectedCategory, selectedItem, exhibits]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setDateRange("all");
    setSelectedCategory("");
    setSelectedItem("");
  };

  
  const printFullReport = () => {
    let totalReceived = 0;
    let totalUnits = 0;
    let unitType = "";

    if (selectedItem) {
      filteredExhibits.forEach((exhibit) => {
        exhibit.childExhibits.forEach((child) => {
          totalReceived += Number(child.receivedAmount) || 0;
          if (child.unit) {
            unitType = child.unit; // Assuming all items of same type have same unit
            totalUnits += 1;
          }
        });
      });
    }
    // Create a hidden iframe instead of new window
    const printFrame = document.createElement("iframe");
    printFrame.style.display = "none";
    document.body.appendChild(printFrame);

    const printDoc = printFrame.contentWindow.document;

    // Use template literals for cleaner HTML
    printDoc.write(`
    <!DOCTYPE html>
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
        max-width: 100%;
        position: relative;
        counter-reset: page;
      }
      .report-header {
        text-align: center;
        padding-bottom: 10px;
        border-bottom: 2px solid #2c5e92;
        position: relative;
      }
      .logo {
        height: 70px;
        margin-bottom: 5px;
      }
      h1 {
        color: #1a3e6e;
        font-size: 24px;
        margin-bottom: 3px;
      }
      .filters-section {
        background: #f0f7ff;
        border: 1px solid #c5d9f1;
        border-radius: 4px;
        padding: 10px 15px;
        margin-bottom: 5px;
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
      .exhibit-card {
        padding: 10px 15px;
        margin-bottom: 5px;
        page-break-inside: avoid;
        border: 1px solid #e0e0e0;
        border-radius: 5px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        overflow: hidden;
      }
      .exhibit-header {
        color: #1a3e6e;
        padding: 10px 15px;
      }
      .exhibit-header h5 {
        color: #2c5e92;
        font-size: 12px;
      }
      .exhibit-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        padding: 12px;
        background: #f9fbfd;
      }
      .exhibit-info p {
        margin: 3px 0;
        font-size: 14px;
      }
      .child-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      .child-table th {
        color: #2c5e92;
        text-align: left;
        padding: 6px 8px;
        font-weight: 600;
      }
      .child-table td {
        padding: 6px 8px;
        border: 1px solid #e0e0e0;
        font-size: 12px;
      }
      .child-table tr:nth-child(even) {
        background: #f8fafc;
      }
      .page-number {
        position: fixed;
        bottom: 10px;
        right: 20px;
        font-size: 12px;
        color: #666;
      }
      .summary-section {
       padding: 15px;
        text-align: right;
        font-size: 16px;
        font-weight: bold;
        color: #2c5e92;
      }
      .summary-item {
        margin-bottom: 8px;
      }
      @media print {
        @page {
          margin: 10mm 12mm 15mm;
          @bottom-right {
            content: "Page " counter(page) " of " counter(pages);
            font-size: 10pt;
            color: #666;
          }
        }
        body {
          padding: 0;
          font-size: 12pt;
        }
        .exhibit-card {
          box-shadow: none;
          border: 1px solid #e0e0e0;
        }
        .report-header {
          margin-top: 0;
        }
        .no-print {
          display: none;
        }
        .page-number {
          display: none;
        }
        .watermark {
          opacity: 0.08;
        }
      }
    </style>
  </head>
  
  <body>
    <div class="report-header">
      <img src="${logo}" alt="Police Logo" class="logo">
      <h1>Registered Exhibits Report</h1>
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
          dateRange !== "all"
            ? `<span class="filter-tag">Date: ${getDateRangeLabel()}</span>`
            : "All Date"
        }
        ${
          selectedCategory
            ? `<span class="filter-tag">Category: ${selectedCategory}</span>`
            : ""
        }
        ${
          selectedItem
            ? `<span class="filter-tag">Item: ${selectedItem}</span>`
            : ""
        }
      </div>
      <p>Total Exhibits: ${filteredExhibits.length}</p>
    </div>
    
    ${filteredExhibits
      .map(
        (exhibit) => `
      <div class="exhibit-card">
        <div class="exhibit-header">
          <h5>Exhibit ID: ${exhibit.id}</h5>
        </div>
        
        <div class="exhibit-grid">
          <div class="exhibit-info">
            <p><strong>Investigator:</strong> ${exhibit.investigatorFName} ${
          exhibit.investigatorMName || "-"
        } ${exhibit.investigatorLName}</p>
            <p><strong>Receiver:</strong> ${exhibit.receiverFName} ${
          exhibit.receiverMName || "-"
        } ${exhibit.receiverLName}</p>
          </div>
          
          <div class="exhibit-info">
            <p><strong>Receipt Number:</strong> ${exhibit.receiptNo}</p>
            <p><strong>Exhibit Date:</strong> ${moment(
              exhibit.exhibitDate
            ).format("YYYY-MM-DD")}</p>
          </div>
          
          <div class="exhibit-info">
            <p><strong>Registration Number:</strong> ${
              exhibit.registrationNumber
            }</p>
            <p><strong>Status:</strong> ${exhibit.status}</p>
          </div>
        </div>
        
        ${
          exhibit.childExhibits.length > 0
            ? `
          <table class="child-table">
            <thead>
              <tr>
                <th>Child ID</th>
                <th>Suspect</th>
                <th>Item</th>
                <th>Description</th>
                <th>Category</th>
                <th>Model</th>
                <th>Amount</th>
                <th>Unit</th>
                <th>Motor</th>
                <th>Chassis</th>
              </tr>
            </thead>
            <tbody>
              ${exhibit.childExhibits
                .map(
                  (child) => `
                <tr>
                  <td>${child.id || "N/A"}</td>
                  <td>${child.suspectFName} ${child.suspectMName || ""} ${
                    child.suspectLName
                  }</td>
                  <td>${child.itemname || "N/A"}</td>
                  <td>${child.description || "N/A"}</td>
                  <td>${child.catDesc || "N/A"}</td>
                  <td>${child.model || "N/A"}</td>
                  <td>${child.receivedAmount || "0"}</td>
                  <td>${child.unit || "N/A"}</td>
                  <td>${child.motorNumber || "N/A"}</td>
                  <td>${child.chassisNumber || "N/A"}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        `
            : `<p style="padding: 10px 15px; color: #666; font-style: italic;">No child exhibits registered</p>`
        }
      </div>
    `
      )
      .join("")}
    
    ${
      selectedItem
        ? `
      <div class="summary-section">
        <div class="summary-item">Total Received Amount for ${selectedItem}: ${totalReceived.toLocaleString()} ${unitType}</div>
      </div>
    `
        : ""
    }
    
    <script>
      setTimeout(() => {
        window.print();
        window.close();
      }, 500);
    </script>
  </body>
</html>
`);

    // Close document stream
    printDoc.close();

    
  };
  const generateFullPDF = async () => {
    setIsGeneratingReport(true);
    try {
      let totalReceived = 0;
      let totalUnits = 0;
      let unitType = "";

      if (selectedItem) {
        filteredExhibits.forEach((exhibit) => {
          exhibit.childExhibits.forEach((child) => {
            totalReceived += Number(child.receivedAmount) || 0;
            if (child.unit) {
              unitType = child.unit;
              totalUnits += 1;
            }
          });
        });
      }

      // Create PDF with matching structure
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      doc.setFont("helvetica");

      // Header with logo
      if (logoBase64) {
        doc.addImage(logoBase64, "PNG", 80, 10, 50, 20);
      }

      doc.setFontSize(18);
      doc.setTextColor("#1a3e6e");
      doc.text("Exhibits Full Report", 105, logoBase64 ? 40 : 20, {
        align: "center",
      });

      // Date stamp
      doc.setFontSize(10);
      doc.setTextColor("#666");
      const generatedDate = new Date().toLocaleDateString();
      doc.text(generatedDate, doc.internal.pageSize.getWidth() - 15, 15, {
        align: "right",
      });

      // Filters section
      const startY = logoBase64 ? 55 : 37;
      let yPosition = startY;
      const activeFilters = [];
      if (searchTerm) activeFilters.push(`Search: "${searchTerm}"`);
      if (dateRange !== "all")
        activeFilters.push(`Date: ${getDateRangeLabel()}`);
      if (selectedCategory) activeFilters.push(`Category: ${selectedCategory}`);
      if (selectedItem) activeFilters.push(`Item: ${selectedItem}`);

      if (activeFilters.length > 0) {
        doc.setDrawColor(197, 217, 241);
        doc.setFillColor(240, 247, 255);
        doc.rect(14, yPosition, doc.internal.pageSize.width - 28, 25, "FD");

        doc.setFontSize(12);
        doc.setTextColor("#2c5e92");
        doc.text("Filters Applied:", 20, yPosition + 8);

        let tagX = 20;
        let tagY = yPosition + 16;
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

      // Total exhibits count
      doc.setFontSize(12);
      doc.setTextColor("#000");
      doc.text(`Total Exhibits: ${filteredExhibits.length}`, 14, yPosition + 8);
      yPosition += 18;

      // Exhibits loop
      filteredExhibits.forEach((exhibit) => {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }

        // Exhibit header
        doc.setFontSize(12);
        doc.setTextColor("#2c5e92");
        doc.text(`Exhibit ID: ${exhibit.id}`, 15, yPosition);
        yPosition += 8;

        // Exhibit info table
        const exhibitInfoData = [
          [
            `Invest Name: ${exhibit.investigatorFName} ${
              exhibit.investigatorMName || ""
            } ${exhibit.investigatorLName}`,
            `Receipt #: ${exhibit.receiptNo}`,
            `Registration #: ${exhibit.registrationNumber}`,
          ],
          [
            `Receiver: ${exhibit.receiverFName} ${
              exhibit.receiverMName || ""
            } ${exhibit.receiverLName}`,
            `Exhibit Date: ${moment(exhibit.exhibitDate).format("YYYY-MM-DD")}`,
            `Status: ${exhibit.status}`,
          ],
        ];

        autoTable(doc, {
          startY: yPosition,
          body: exhibitInfoData,
          theme: "plain",
          styles: {
            fontSize: 10,
            cellPadding: 2,
            lineColor: [255, 255, 255],
            textColor: [0, 0, 0],
            font: "helvetica",
          },
          tableWidth: "wrap",
        });
        yPosition = doc.lastAutoTable.finalY + 5;

        // Child exhibits table
        if (exhibit.childExhibits.length > 0) {
          const childTableData = exhibit.childExhibits.map((child) => [
            child.id || "N/A",
            `${child.suspectFName} ${child.suspectMName || ""} ${
              child.suspectLName
            }`,
            child.itemname || "N/A",
            child.description || "N/A",
            child.catDesc || "N/A",
            child.model || "N/A",
            child.receivedAmount?.toString() || "0",
            child.unit || "N/A",
            child.motorNumber || "N/A",
            child.chassisNumber || "N/A",
          ]);

          autoTable(doc, {
            startY: yPosition,
            head: [
              [
                "Child ID",
                "Suspect",
                "Item",
                "Description",
                "Category",
                "Model",
                "Amount",
                "Unit",
                "Motor #",
                "Chassis #",
              ],
            ],
            body: childTableData,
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
            tableWidth: "auto",
            margin: { top: 5 },
          });

          yPosition = doc.lastAutoTable.finalY + 10;
        } else {
          doc.setFontSize(10);
          doc.setTextColor("#666");
          doc.text("No child exhibits registered", 20, yPosition);
          yPosition += 10;
        }

        yPosition += 5;
      });

      // Summary section
      if (selectedItem && yPosition > 230) {
        doc.addPage();
        yPosition = 20;
      }

      if (selectedItem) {
        doc.setFontSize(12);
        doc.setTextColor("#2c5e92");
        doc.setFont("bold");
        const summaryText = `Total Received Amount for ${selectedItem}: ${totalReceived.toLocaleString()} ${unitType}`;
        doc.text(summaryText, doc.internal.pageSize.width - 15, yPosition, {
          align: "right",
        });
        yPosition += 10;
      }

      // Page numbers
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        doc.setFontSize(9);
        doc.setTextColor(102);
        doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, {
          align: "center",
        });
      }

      // Save PDF
      const pdfBlob = doc.output("blob");
      const fileName = `exhibits-report-${moment().format(
        "YYYYMMDD-HHmmss"
      )}.pdf`;

      if ("showSaveFilePicker" in window) {
        const options = {
          suggestedName: fileName,
          types: [
            {
              description: "PDF Document",
              accept: { "application/pdf": [".pdf"] },
            },
          ],
        };

        try {
          const handle = await (window as any).showSaveFilePicker(options);
          const writable = await handle.createWritable();
          await writable.write(pdfBlob);
          await writable.close();
        } catch (error) {
          console.log("Save cancelled by user");
        }
      } else {
        const url = URL.createObjectURL(pdfBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);
      }
    } catch (error) {
      console.error("Error generating PDF:", error);
      setError(
        `Failed to generate report: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsGeneratingReport(false);
    }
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

  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "registrationNumber", headerName: "Reg#", width: 100 },
    {
      field: "receiverFullName",
      headerName: "Receiver Name",
      width: 150,
      valueGetter: (_value, row: any) =>
        `${row.receiverFName} ${row.receiverMName || ""} ${row.receiverLName}`,
    },
    {
      field: "investigatorFullName",
      headerName: "Invest Name",
      width: 150,
      valueGetter: (_value, row: any) =>
        `${row.investigatorFName} ${row.investigatorMName || ""} ${
          row.investigatorLName
        }`,
    },
    { field: "receiptNo", headerName: "Receipt #", width: 120 },

    { field: "exhibitDate", headerName: "Date", width: 120 },

    { field: "description", headerName: "Description", width: 150 },
    {
      field: "status",
      headerName: "Status",
      width: 120,
    },
    {
      field: "childCount",
      headerName: "No child",
      width: 120,
      valueGetter: (_value, row: any) => row.childExhibits.length,
    },
  ];

  return (
    <Box sx={styles.container}>
      <Box sx={styles.header}>
        {/* <Avatar src={logo} alt="Logo" sx={styles.logo} variant="square" /> */}
        <Typography variant="h5" component="h1">
          <strong>Exhibit Full Report</strong>
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Filter Controls */}
      <CardContent>
        <Box sx={styles.filterContainer}>
          <TextField
            fullWidth
            label="Search Exhibits"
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

          <FormControl fullWidth sx={{ flex: "1 1 80px" }}>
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

          <FormControl fullWidth sx={{ flex: "1 1 80px" }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={selectedCategory ?? ""}
              onChange={(e) => setSelectedCategory(e.target.value as string)}
              label="Category"
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((category, index) => (
                <MenuItem
                  key={
                    category.id?.toString() ??
                    category.description ??
                    `category-${index}`
                  }
                  value={category.description}
                >
                  {category.description}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth sx={{ flex: "1 1 80px" }}>
            <InputLabel>Item Name</InputLabel>
            <Select
              value={selectedItem ?? ""}
              onChange={(e) => setSelectedItem(e.target.value)}
              label="Item Name"
              disabled={!selectedCategory}
            >
              <MenuItem value="">All Items</MenuItem>
              {itemsForSelectedCategory.map((item, index) => (
                <MenuItem key={index} value={item}>
                  {item}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box sx={styles.buttonsContainer}>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={generateFullPDF}
            disabled={isGeneratingReport || isLoading}
            sx={styles.button.download}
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
            onClick={printFullReport}
            disabled={isLoading}
            sx={styles.button.print}
          >
            Print
          </Button>
          <Button
            variant="outlined"
            startIcon={<Clear />}
            onClick={handleClearFilters}
            sx={styles.button.clear}
          >
            Clear
          </Button>
        </Box>

        {/* Active filters display */}
        {(searchTerm ||
          dateRange !== "all" ||
          selectedCategory ||
          selectedItem) && (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {searchTerm && (
              <Chip
                label={`Search: "${searchTerm}"`}
                onDelete={() => setSearchTerm("")}
                sx={styles.filterChip}
              />
            )}
            {dateRange !== "all" && (
              <Chip
                label={`Date: ${getDateRangeLabel()}`}
                onDelete={() => setDateRange("all")}
                sx={styles.filterChip}
              />
            )}
            {selectedCategory && (
              <Chip
                label={`Category: ${selectedCategory}`}
                onDelete={() => setSelectedCategory("")}
                sx={styles.filterChip}
              />
            )}
            {selectedItem && (
              <Chip
                label={`Item: ${selectedItem}`}
                onDelete={() => setSelectedItem("")}
                sx={styles.filterChip}
              />
            )}
          </Box>
        )}

        <Typography variant="body2" sx={styles.countText}>
          Showing: {filteredExhibits.length} exhibits
        </Typography>

        <div style={styles.grid}>
          <DataGrid
            rows={filteredExhibits}
            columns={[...columns]}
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

export default ExhibitReports;
