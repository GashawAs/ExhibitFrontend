import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Chip,
  Card,
  CardContent,
  CardHeader,
} from "@mui/material";
import { CheckCircle, RotateRight, Error } from "@mui/icons-material";
// import { toast } from 'sonner';
import {
  getAllTrustExhibits,
  ExhibitTrust,
  getTrustExhibitById,
} from "../../services/TrustService";
const TrustReturn: React.FC = () => {
  const [requests, setRequests] = useState<ExhibitTrust[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchRequests = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getAllTrustExhibits();
        const filteredRequests = data.filter(
          (trust: ExhibitTrust) =>
            trust.status === "Not Returned" || trust.status === "Pending"
        );
        setRequests(filteredRequests);
      } catch (err) {
        let errorMessage: string;
        if (err instanceof Error) {
          errorMessage = err.message;
        } else {
          errorMessage = "Failed to fetch trust requests";
        }
        setError(errorMessage);
        // toast.error('Failed to fetch trust. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchRequests();
  }, []);
  const handleAccept = async (trust: ExhibitTrust) => {
    try {
      // toast.loading("Processing trust...", { id: "process-trust" });

      let trustData = null;

      if (trust.status === "Pending") {
        try {
          const response: any = await getTrustExhibitById(trust.id);
          console.log("Fetched Exhibit Data:", response);
          trustData = response?.data ?? response;
          // Ensure trustData contains only serializable values
          trustData = JSON.parse(
            JSON.stringify({
              ...trustData,
              id: trustData.id || "",
              ownerFname: trustData.ownerFname || "",
              ownerLname: trustData.ownerLname || "",
              registrationNumber: trustData.registrationNumber || "",
              description: trustData.description || "",
              itemName: trustData.itemName || "",
              itemAmount: trustData.itemAmount || "",
              registeredDate:
                trustData.registeredDate ||
                new Date().toISOString().split("T")[0],
              itemId: trustData.itemId || "",
              investigationOffice: trustData.investigationOffice || "",
              status: trustData.status || [],
            })
          );
        } catch (error) {
          console.error("Error fetching trust data:", error);
          // toast.error("Failed to fetch trust data.");
        }
      }
      // toast.dismiss("process-request");
      if (trustData) {
        // toast.success("Exhibit found. Proceeding to return registration.");
      } else {
        // toast.info("Proceeding to new trust registration.");
      }
      console.log("Navigating with data:", JSON.stringify(trustData, null, 2)); // Debugging
      navigate("/return-registration", {
        state: {
          id: trust.id,
          itemName: trust.itemName,
          itemAmount: trust.itemAmount,
          exhibit: trustData || {}, // Ensure exhibitData is always an object
          isExhibitDisabled: !!trustData,
          itemId: trust.itemId, // Add itemId
          registrationNumber: trust.registrationNumber, // Add registrationNumber
        },
      });
    } catch (err) {
      console.error("Error in handleAccept:", err);
      // toast.error("Failed to fetch trust data. Please try again later.");
    }
  };
  const currentDate = new Date().toISOString().split("T")[0]; // Get current date in YYYY-MM-DD format
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#f5f5f5",
      }}
    >
      {/* <Header /> */}

      <Container maxWidth="lg" sx={{ py: 4, flexGrow: 1 }}>
        <Card elevation={3}>
          <CardHeader
            title="Trust Returns"
            sx={{
              borderBottom: "1px solid #e0e0e0",
              textAlign: "center",
              "& .MuiCardHeader-title": { fontSize: "1.5rem", fontWeight: 600, color:'#12314d' },
            }}
          />
          <CardContent sx={{ p: 3 }}>
            {isLoading ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  py: 10,
                }}
              >
                <CircularProgress size={40} color="primary" sx={{ mr: 2 }} />
                <Typography variant="h6">Loading trusts...</Typography>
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
              <TableContainer component={Paper} variant="outlined">
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#f5f5f5" }}>
                      <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        Description
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        owner FName
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        owner LName
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        registration Number
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}> itemId</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {" "}
                        investigationOffice
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}> item Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        registered Date
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>
                        item amount
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {requests.map((trust) => (
                      <TableRow
                        key={trust.id}
                        sx={{
                          "&:hover": { bgcolor: "#f9f9f9" },
                          transition: "background-color 0.2s",
                        }}
                      >
                        <TableCell sx={{ fontWeight: 500 }}>
                          {trust.id}
                        </TableCell>
                        <TableCell>{trust.description}</TableCell>
                        <TableCell>{trust.ownerFname}</TableCell>
                        <TableCell>{trust.ownerLname}</TableCell>
                        <TableCell>{trust.registrationNumber}</TableCell>
                        <TableCell>{trust.itemId}</TableCell>
                        <TableCell>{trust.investigationOffice}</TableCell>
                        <TableCell>{trust.itemName}</TableCell>
                        <TableCell>{trust.registeredDate}</TableCell>
                        <TableCell>{trust.itemAmount}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={trust.status}
                            color={
                              trust.status === "Active" ? "success" : "warning"
                            }
                           
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            onClick={() => handleAccept(trust)}
                            variant="contained"
                            size="small"
                            color="primary"
                            sx={{
                              backgroundColor: "#12314d",
                              "&:hover": { transform: "scale(1.05)" },
                              transition: "transform 0.2s",
                            }}
                          >
                            Return
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info" icon={<Error />}>
                <Typography variant="body1">
                  No "Active" or "Pending" trusts found.
                </Typography>
              </Alert>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};
export default TrustReturn;
