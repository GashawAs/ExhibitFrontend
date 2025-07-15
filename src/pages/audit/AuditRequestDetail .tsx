import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Typography,
  CircularProgress,
  IconButton,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowBack } from "@mui/icons-material";



const AuditRequestDetail : React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<RequestAudit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const getFullName = (
    first: string | null,
    middle: string | null,
    last: string | null
  ) => {
    // return [first, middle, last].filter(Boolean).join(' ');
    const nameParts = [first, middle, last].filter(Boolean);
    return nameParts.length > 0 ? nameParts.join(' ') : "No value";
  };

  useEffect(() => {
    if (!id) return;
    
      const fetchExhibit = async () => {
        try {
          setLoading(true);
          setError(null);
          const token = localStorage.getItem("token");
          const response = await fetch(`http://localhost:9191/admin/auditExhibit/exhibitRequest/${id}`,{
          headers: {
              'Authorization': `Bearer ${token}`
            }
        });
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
    
          const data = await response.json();
          console.log("API raw response:", data);
          setRequest(data.data);
        } catch (err: any) {
          console.error("Error fetching audit details:", err.message);
          setError("Failed to load audit details.");
        } finally {
          setLoading(false);
        }
      };
    fetchExhibit();
  }, [id]);
  
  const renderField = (label: string, newValue: any, oldValue: any) => (
    <Box 
      display="grid" 
      gridTemplateColumns="1fr 1fr 1fr" 
      gap={2}
      sx={{ 
        p: 2,
        borderBottom: '1px solid #e0e0e0',
        '&:last-child': { borderBottom: 'none' },
        backgroundColor: '#f8f9fa',
        borderRadius: 1,
        mb: 1
      }}
    >
      <Box sx={{ pr: 2, borderRight: '1px solid #eeeeee' }}>
        <Typography variant="subtitle2" sx={{ color: '#6c757d', fontSize: '0.875rem', mb: 0.5 }}>
          Field
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 500, color: '#2d3436' }}>
          {label}
        </Typography>
      </Box>

      <Box sx={{ pr: 2, borderRight: '1px solid #eeeeee' }}>
        <Typography variant="subtitle2" sx={{ color: '#6c757d', fontSize: '0.875rem', mb: 0.5 }}>
          Old Data
        </Typography>
        <Typography variant="body1" sx={{ color: '#e63946', fontStyle: oldValue ? 'normal' : 'italic' }}>
          {oldValue ?? "No value"}
        </Typography>
      </Box>

      <Box>
        <Typography variant="subtitle2" sx={{ color: '#6c757d', fontSize: '0.875rem', mb: 0.5 }}>
          New Data
        </Typography>
        <Typography variant="body1" sx={{ color: '#2a9d8f', fontStyle: newValue ? 'normal' : 'italic' }}>
          {newValue ?? "No value"}
        </Typography>
      </Box>
    </Box>
  );



  
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (!request) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <Typography>Exhibit Audit not found.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      display: 'flex', 
      justifyContent: 'center', 
      p: 3,
      minHeight: '100vh',
      backgroundColor: '#f4f6f8'
    }}>
      <Card sx={{ 
        width: '100%',
        maxWidth: 1200,
        boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
        borderRadius: 3
      }}>
   
        <CardHeader 
          title={
            <Box display="flex" alignItems="center">
              <IconButton 
                onClick={() => navigate(-1)}
                sx={{
                  color: '#e8cd89',
                  mr: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                <ArrowBack />
              </IconButton>
              <Typography variant="h5">Audit Request Detail </Typography>
             
            </Box>
          }
          sx={{ 
            backgroundColor: '#12314d',
            color: '#e8cd89',
            borderTopLeftRadius: '8px !important',
            borderTopRightRadius: '8px !important',
            py: 2
          }}
        />
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ 
            mb: 3,
            p: 2,
            backgroundColor: '#f8f9fa',
            borderRadius: 1,
            border: '1px solid #eeeeee'
          }}>
            <Typography variant="body2" sx={{ mb: 1, color: '#495057' }}>
              <strong>User:</strong> {request.currentuser}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: '#495057' }}>
              <strong>Machine:</strong> {request.machinename}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: '#495057' }}>
              <strong>Action:</strong> {request.action}
            </Typography>
            <Typography variant="body2" sx={{ color: '#495057' }}>
              <strong>Action Date:</strong> {new Date(request.actiondate).toLocaleString()}
            </Typography>
          </Box>

          <Box sx={{ 
            mt: 2,
            borderTop: '2px solid #2d3436',
            pt: 2
          }}>
            {renderField("Request Id", request?.requestid_new, request?.requestid_old)}
            {renderField("Crime Registration Number", request?.cr_new, request?.cr_old)}
            {renderField("Daily Reference", request.daily_ref_new, request.daily_ref_old)}
            {renderField("Investiigation Office", request.investigation_office_new, request.investigation_office_old)}
            {renderField("Request Date", request.request_date_new, request.request_date_old)}
            {renderField("Description", request.description_new, request.description_old)}

            {/* {renderField("Investigation Office", request.investigation_office_new, request.investigation_office_old)} */}
              
              
              {/* {renderField(
              "Investigator Full Name", 
              getFullName(
                request.investigatorfname_new,
                request.investigatormname_new,
                request.investigatorlname_new
              ),
              getFullName(
                request.investigatorfname_old,
                request.investigatormname_old,
                request.investigatorlname_old
              )
            )}
            {renderField(
              "Receiver Full Name", 
              getFullName(
                exhibit.receiverfname_new,
                exhibit.receivermname_new,
                exhibit.receiverlname_new
              ),
              getFullName(
                exhibit.receiverfname_old,
                exhibit.receivermname_old,
                exhibit.receiverlname_old
              )
            )} */}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AuditRequestDetail ;
interface RequestAudit{
  requestid_new: number;
  cr_new: string;
  daily_ref_new: string;
  description_new: string;
  investigation_office_new: string;
  request_date_new: Date;
  status_new: string;
  // Old values
  requestid_old: number;
  cr_old: string;
  daily_ref_old: string;
  description_old: string;
  investigation_office_old: string;
  request_date_old: Date;
  status_old: string;

  currentuser: string;
  machinename: string;
  action: string;
  actiondate: string;
}

