import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  CircularProgress,
  Alert,
  Button,
  Chip,
  Typography,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { Error } from "@mui/icons-material";
import { toast } from "sonner";
import {
  ExhibitRequest,
  getAllRequests,
  getExhibitByRequestId,
} from "../../services/RequestServices";
import { DataGrid, GridColDef, GridToolbar } from "@mui/x-data-grid";
import notify from "../../components/notification/notify";

const ExhibitRequests: React.FC = () => {
  const [requests, setRequests] = useState<ExhibitRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const isMediumScreen = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    const fetchRequests = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getAllRequests();
        const filteredRequests = data.filter(
          (request: ExhibitRequest) =>
            request.status === "Active" || request.status === "Pending"
        );
        setRequests(filteredRequests);
      } catch (err) {
        let errorMessage: string;
        if (err instanceof Error) {
          errorMessage = err.message;
        } else {
          errorMessage = "Failed to fetch exhibit requests";
        }
        setError(errorMessage);
        notify.error(
          "Failed to fetch exhibit requests. Please try again later."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const handleAccept = async (request: ExhibitRequest) => {
    try {
      toast.loading("Processing request...", { id: "process-request" });

      let exhibitData = null;

      if (request.status === "Pending") {
        try {
          const response: any = await getExhibitByRequestId(request.id);
          exhibitData = response?.data ?? response;
          exhibitData = JSON.parse(
            JSON.stringify({
              ...exhibitData,
              exhibitRegistrationNumber:
                exhibitData.exhibitRegistrationNumber || "",
              id: exhibitData.id || "",
              investigatorName: exhibitData.investigatorName || "",
              receiptNo: exhibitData.receiptNo || "",
              description: exhibitData.description || "",
              suspectName: exhibitData.suspectName || "",
              receiverName: exhibitData.receiverName || "",
              exhibitDate:
                exhibitData.exhibitDate ||
                new Date().toISOString().split("T")[0],
              catDesc: exhibitData.catDesc || "",
              requestId: exhibitData.requestId || "",
              exhibitChilds: exhibitData.exhibitChilds || [],
            })
          );
        } catch (error) {
          console.error("Error fetching exhibit data:", error);
          notify.error("Failed to fetch exhibit data.");
        }
      }

      if (exhibitData) {
        console.log("testing sucess");
        notify.success("Exhibit found. Proceeding to child registration.");
      } else {
        console.log("testing info");
        notify.info("Proceeding to new exhibit registration.");
      }

      navigate("/exhibit-registration", {
        state: {
          requestId: request.id,
          dailyRef: request.dailyRef,
          exhibit: exhibitData || {},
          isExhibitDisabled: !!exhibitData,
          allowAddChilds: true,
        },
      });
    } catch (err) {
      console.error("Error in handleAccept:", err);
      notify.error("Failed to fetch exhibit data. Please try again later.");
    }
  };

  const getVisibleColumns = () => {
    const baseColumns: GridColDef[] = [
      {
        field: "id",
        headerName: "ID",
        flex: 1,
      },
      {
        field: "dailyRef",
        headerName: "Daily Ref",
        flex: 1,
      },
      {
        field: "cr",
        headerName: "CR/NO",
        flex: 1,
      },
      {
        field: "investigationOffice",
        headerName: "Invest Office",
        flex: 1,
      },
      {
        field: "requestDate",
        headerName: "Request Date",
        width: 120,
      },
      {
        field: "status",
        headerName: "Status",
        width: 100,
        renderCell: (params) => (
          <span
            style={{
              padding: "4px 8px",
              borderRadius: "12px",
              fontSize: "0.75rem",
              backgroundColor: "#cfe2ff",
            }}
          >
            {params.value}
          </span>
        ),
      },
      {
        field: "description",
        headerName: "Description",
        flex: 2,
        minWidth: isSmallScreen ? 150 : undefined,
      },
      {
        field: "actions",
        headerName: "Actions",
        width: 100,
        renderCell: (params: { row: ExhibitRequest }) => (
          <Button
            onClick={() => handleAccept(params.row)}
            variant="contained"
            size="small"
            style={{
              padding: "2px 4px",
              minWidth: "40px",
              borderRadius: "4px",
              fontSize: "0.7rem",
              background: "#12314d",
              color: "#e8cd89",
            }}
          >
            Accept
          </Button>
        ),
      },
    ];

    if (isSmallScreen) {
      return baseColumns.filter((col) =>
        ["description", "status", "actions"].includes(col.field)
      );
    } else if (isMediumScreen) {
      return baseColumns.filter(
        (col) => !["dailyRef", "cr", "investigationOffice"].includes(col.field)
      );
    }
    return baseColumns;
  };

  const columns = getVisibleColumns();

  return (
    <Box
      sx={{
        bgcolor: "#f5f5f5",
        p: isSmallScreen ? 1 : 3,
        borderRadius: 2,
        boxShadow: 2,
        width: "100%",
        overflow: "auto",
      }}
    >
      <Typography
        variant={isSmallScreen ? "h6" : "h5"}
        align="center"
        color="#12314d"
        mb={3}
        sx={{ fontWeight: "bold" }}
      >
        Received Exhibit Requests
      </Typography>
      {isLoading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            py: 10,
            flexDirection: isSmallScreen ? "column" : "row",
          }}
        >
          <CircularProgress
            size={40}
            color="primary"
            sx={{ mr: isSmallScreen ? 0 : 2, mb: isSmallScreen ? 2 : 0 }}
          />
          <Typography variant={isSmallScreen ? "body1" : "h6"}>
            Loading requests...
          </Typography>
        </Box>
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          }
          sx={{ alignItems: "flex-start" }}
        >
          <Typography variant="body1" fontWeight="medium">
            {error}
          </Typography>
        </Alert>
      ) : requests.length > 0 ? (
        <Box
          sx={{
            width: "100%",
            // height: isSmallScreen ? "70vh" : "75vh",
            "& .MuiDataGrid-root": {
              fontSize: isSmallScreen ? "0.75rem" : "0.875rem",
            },
          }}
        >
          <DataGrid
            rows={requests}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: isSmallScreen ? 5 : 5,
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
            autoPageSize={isSmallScreen}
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
        </Box>
      ) : (
        <Alert severity="info" icon={<Error />}>
          <Typography variant="body1">No exhibit requests found.</Typography>
        </Alert>
      )}
    </Box>
  );
};

export default ExhibitRequests;
