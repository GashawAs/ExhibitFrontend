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



const AuditTrustDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [exhibit, setExhibit] = useState<TrustAudit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const getFullName = (
    first: string | null,
    // middle: string | null,
    last: string | null
  ) => {
    // return [first, middle, last].filter(Boolean).join(' ');
    const nameParts = [first, last].filter(Boolean);
    return nameParts.length > 0 ? nameParts.join(' ') : "No value";
  };

  useEffect(() => {
    if (!id) return;
    
      const fetchExhibit = async () => {
        try {
          setLoading(true);
          setError(null);
          const token = localStorage.getItem("token");
          const response = await fetch(`http://localhost:9191/admin/auditExhibit/exhibitTrust/${id}`,{
          headers: {
              'Authorization': `Bearer ${token}`
            }
        });
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
    
          const data = await response.json();
          console.log("API raw response:", data);
          setExhibit(data.data);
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

  if (!exhibit) {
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
            
            <Box display="flex" alignItems="center" >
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
              <Typography variant="h5" >Audit Trust Detail</Typography>
             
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
        <CardContent sx={{ p: 1 }}>
          <Box sx={{ 
            // mb: 3,
            p: 1,
            backgroundColor: '#f8f9fa',
            borderRadius: 1,
            border: '1px solid #eeeeee'
          }}>
            <Typography variant="body2" sx={{ mb: 1, color: '#495057' }}>
              <strong>User:</strong> {exhibit.currentuser}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: '#495057' }}>
              <strong>Machine:</strong> {exhibit.machinename}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: '#495057' }}>
              <strong>Action:</strong> {exhibit.action}
            </Typography>
            <Typography variant="body2" sx={{ color: '#495057' }}>
              <strong>Action Date:</strong> {new Date(exhibit.actiondate).toLocaleString()}
            </Typography>
          </Box>

          <Box sx={{ 
            mt: 2,
            borderTop: '2px solid #2d3436',
            pt: 2
          }}>
            {renderField("Trust ID", exhibit.exhibittrust_id_new, exhibit.exhibittrust_id_old)}
            {renderField("Registration Number", exhibit.registration_number_new, exhibit.registration_number_old)}
            {renderField("Description", exhibit.description_new, exhibit.description_old)}
            {renderField("Item Amount", exhibit.item_amount_new, exhibit.item_amount_old)}
            {renderField("Item Id", exhibit.item_id_new, exhibit.item_id_old)}
            {renderField("Investigation Office", exhibit.investigation_office_new, exhibit.investigation_office_old)}

            {renderField("Item Name", exhibit.item_name_new, exhibit.item_name_old)}
            {renderField("Registration Date", exhibit.registered_date_new, exhibit.registered_date_old)}
            {renderField("Registration Number", exhibit.registration_number_new, exhibit.registration_number_old)}

            {renderField("Item Amount", exhibit.item_amount_new, exhibit.item_amount_old)}
            {renderField("Item Id", exhibit.item_id_new, exhibit.item_id_old)}
            {renderField("Investigation Office", exhibit.investigation_office_new, exhibit.investigation_office_old)} 
    
              {renderField(
              "Owner Full Name", 
              getFullName(
                exhibit.owner_fname_new,
                exhibit.owner_lname_new,
                // exhibit.investigatorlname_new
              ),
              getFullName(
                exhibit.owner_fname_old,
                exhibit.owner_lname_old,
                // exhibit.investigatorlname_old
              )
            )}

            {/* {renderField(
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

export default AuditTrustDetail;

 interface TrustAudit {
  id: number;
  exhibittrust_id_new: number;
  description_new: string;
  investigation_office_new: string;
  item_amount_new: number;
  item_id_new: string;
  item_name_new: string;
  owner_fname_new: string;
  owner_lname_new: string;
  registered_date_new: string; // ISO string format (from Java Date)
  registration_number_new: string;
  status_new: string;
  exhibittrust_id_old: number;
  description_old: string;
  investigation_office_old: string;
  item_amount_old: number;
  item_id_old: string;
  item_name_old: string;
  owner_fname_old: string;
  owner_lname_old: string;
  registered_date_old: string; // Stored as string in Java
  registration_number_old: string;
  status_old: string;
  currentuser: string;
  machinename: string;
  action: string;
  actiondate: string; // ISO string format (from Java Date)
}

