import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Box,
  MenuItem,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  Grid,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import axios from "axios";
import notify from "../../../components/notification/notify";

interface ReportItem {
  id: string;
  catDesc: string;
  itemname: string;
  exhibitDate: string;
  regnumber: string;
  status: string;
  suspectFName: string;
  suspectMName: string;
  suspectLName: string;
  exhibitId: string;
  receivedAmount: number;
  count: number;
  totalAmount: number;
  unit: string;
}

const ItemReport: React.FC = () => {
  const [reportData, setReportData] = useState<ReportItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<string>("");
  const [itemNames, setItemNames] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [totalSummary, setTotalSummary] = useState<{
    totalAmount: number;
    unit: string;
    showSummary: boolean; // New flag to control visibility
  }>({ totalAmount: 0, unit: "", showSummary: false });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem("token");
        const response: any = await axios.get(
          "http://localhost:9191/adminuser/category/all",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const categoryNames = response.data.data.map(
          (cat: { description: any; }) => cat.description
        );
        setCategories(categoryNames);
      } catch (error) {
        console.error("Error fetching categories:", error);
        notify.error("Error fetching categories");
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      const fetchItems = async () => {
        try {
          const token = localStorage.getItem("token");
          const catResponse: any = await axios.get(
            "http://localhost:9191/adminuser/category/all",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          const category = catResponse.data.data.find(
            (cat: any) => cat.description === selectedCategory
          );

          if (category) {
            const token = localStorage.getItem("token");
            const response: any = await axios.get(
              `http://localhost:9191/adminuser/item/getItems`,
              {
                params: {
                  desc: selectedCategory,
                },
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            const items = response.data.data || [];
            setItemNames(items);
            setSelectedItem("");
          }
        } catch (error) {
          console.error("Error fetching items:", error);
          notify.error("Error fetching items for this category");
        }
      };

      fetchItems();
    }
  }, [selectedCategory]);

  useEffect(() => {
    if (reportData.length > 0 && totalSummary.showSummary) {
      const total = reportData.reduce(
        (sum, item) => sum + (item.receivedAmount || 0),
        0
      );

      const unitCounts = reportData.reduce(
        (acc: Record<string, number>, item) => {
          if (item.unit) {
            acc[item.unit] = (acc[item.unit] || 0) + 1;
          }
          return acc;
        },
        {}
      );

      const commonUnit =
        Object.entries(unitCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "";

      setTotalSummary((prev) => ({
        ...prev,
        totalAmount: total,
        unit: commonUnit,
      }));
    } else {
      setTotalSummary((prev) => ({
        ...prev,
        totalAmount: 0,
        unit: "",
      }));
    }
  }, [reportData, totalSummary.showSummary]);

  const generateReport = async () => {
    if (!startDate || !endDate) {
      notify.error("Please select both start and end dates");
      return;
    }

    setIsLoading(true);
    try {
      if (!selectedCategory) {
        throw new Error("Please select Category first");
      }

      const token = localStorage.getItem("token");

      const params: any = {
        date1: startDate.toISOString().split("T")[0],
        date2: endDate.toISOString().split("T")[0],
        catName: selectedCategory,
      };

      let endpoint: string;
      let showSummary = false;

      if (selectedItem) {
        params.item = selectedItem;
        endpoint = "http://localhost:9191/adminuser/exhibitChild/itemByDate";
        showSummary = true;
      } else {
        endpoint = "http://localhost:9191/adminuser/exhibitChild/catByDate";
        showSummary = false;
      }

      setTotalSummary((prev) => ({ ...prev, showSummary }));

      const response: any = await axios.get(endpoint, {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const dataWithIds = (response.data.data || []).map(
        (item: any, index: number) => ({
          ...item,
          id: index.toString(),
        })
      );

      setReportData(dataWithIds);
    } catch (error) {
      console.error("Error fetching:", error);
      notify.error("Error fetching data");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadReport = async () => {
    if (!startDate || !endDate) {
      notify.error("Please select both start and end dates");
      return;
    }

    setIsLoading(true);
    try {
      if (!selectedCategory) {
        throw new Error("Please select Category first");
      }

      const token = localStorage.getItem("token");

      const params: any = {
        date1: startDate.toISOString().split("T")[0],
        date2: endDate.toISOString().split("T")[0],
        catName: selectedCategory,
      };

      let endpoint: string;

      if (selectedItem) {
        params.item = selectedItem;
        endpoint = "http://localhost:9191/admin/generateReportwithExhibitItem";
      } else {
        endpoint = "http://localhost:9191/admin/generateReportwithExhibitGroup";        
      }

      // Fetch report as a Blob (PDF, Excel, etc.)
      const response = await axios.get(endpoint, {
        params,
        responseType: "blob",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;

      // Optional: use Content-Disposition header if server sends file name
      const contentDisposition = response.headers["content-disposition"];
      const fileNameMatch = contentDisposition?.match(/filename="?(.+)"?/);
      const fileName = fileNameMatch?.[1] || "report.pdf";

      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error generating report:", error);
      notify.error("Error generating report");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (reportData.length > 0) {
      const total = reportData.reduce(
        (sum, item) => sum + (item.receivedAmount || 0),
        0
      );

      const unitCounts = reportData.reduce(
        (acc: Record<string, number>, item) => {
          if (item.unit) {
            acc[item.unit] = (acc[item.unit] || 0) + 1;
          }
          return acc;
        },
        {}
      );

      const commonUnit =
        Object.entries(unitCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "";

      setTotalSummary((prev) => ({
        ...prev,
        totalAmount: total,
        unit: commonUnit,
      }));
    }
  }, [reportData]);

  const columns: GridColDef[] = [
    { field: "exhibitId", headerName: "Exhibit ID", flex: 1 },
    { field: "catDesc", headerName: "Exhibit Type", flex: 1 },
    { field: "itemname", headerName: "Item Name", flex: 1 },
    {
      field: "suspectName",
      headerName: "Suspect Full Name",
      flex: 1,
      valueGetter: (_value, row) =>
        `${row.suspectFName || ""} ${row.suspectMName || ""} ${
          row.suspectLName || ""
        }`.trim(),
    },
    {
      field: "receivedAmount",
      headerName: "Received Amount",
      flex: 1,
      renderCell: (params) => `${params.value} ${params.row.unit || ""}`,
    },
    { field: "regnumber", headerName: "Reg #", flex: 1 },
    { field: "exhibitDate", headerName: "Date", flex: 1 },
    { field: "status", headerName: "Status", flex: 1 },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Card elevation={3}>
        <CardHeader
          title="Exhibit Items Report"
          // subheader="Filter by category, item name, and date range"
        />

        <CardContent>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Exhibit Type</InputLabel>
                <Select
                  value={selectedCategory}
                  onChange={(e) =>
                    setSelectedCategory(e.target.value as string)
                  }
                  label="Category"
                >
                  <MenuItem value="">All Categories</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Item Name</InputLabel>
                <Select
                  value={selectedItem}
                  onChange={(e) => setSelectedItem(e.target.value as string)}
                  label="Item Name"
                  disabled={!selectedCategory}
                >
                  <MenuItem value="">All Items</MenuItem>
                  {itemNames.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <Grid item xs={12} md={2}>
                <DatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  slotProps={{
                    textField: { variant: "outlined" },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <DatePicker
                  label="End Date"
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  slotProps={{
                    textField: { variant: "outlined" },
                  }}
                  minDate={startDate ?? undefined}
                />
              </Grid>
            </LocalizationProvider>

            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="contained"
                // color="primary"
                onClick={generateReport}
                disabled={isLoading}
                sx={{ height: "56px", color: "#e8cd89", bgcolor: "#12314d" }}
              >
                {isLoading ? "Loading..." : "Show"}
              </Button>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="contained"
                onClick={downloadReport}
                disabled={isLoading}
                sx={{ height: "56px", color: "#e8cd89", bgcolor: "#12314d" }}
              >
                {isLoading ? "Downloading..." : "Print"}
              </Button>
            </Grid>
          </Grid>
          {totalSummary.showSummary && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                // mt: 2,
                // p: 2,
                backgroundColor: "#f5f5f5",
                borderRadius: 1,
              }}
            >
              <Typography variant="h6">
                Total {selectedItem}: {totalSummary.totalAmount}{" "}
                {totalSummary.unit}
              </Typography>
            </Box>
          )}
          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          ) : reportData.length > 0 ? (
            <Box sx={{ height: 300, width: "100%" }}>
              <DataGrid
                rows={reportData}
                columns={columns}
                initialState={{
                  pagination: {
                    paginationModel: { pageSize: 5, page: 0 },
                  },
                }}
                pageSizeOptions={[5, 10, 20, 50]}
                sx={{
                  "& .MuiDataGrid-footerContainer": {
                    justifyContent: "flex-end",
                  },
                }}
              />
            </Box>
          ) : (
            <Box sx={{ textAlign: "center", p: 4 }}>
              <Typography color="text.secondary">
                No data available. Please select filters and generate report.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default ItemReport;
