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


const AuditTrustReturnDetail : React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [exhibit, setExhibit] = useState<TrustReturnAudit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const getFullName = (
    first: string | null,
    // middle: string | null,
    last: string | null
  ) => {
    // return [first, middle, last].filter(Boolean).join(' ');
    const nameParts = [first,  last].filter(Boolean);
    return nameParts.length > 0 ? nameParts.join(' ') : "No value";
  };

  useEffect(() => {
    if (!id) return;
    
      const fetchReturn = async () => {
        try {
          setLoading(true);
          setError(null);
          const token = localStorage.getItem("token");
          const response = await fetch(`http://localhost:9191/admin/auditExhibit/exhibitTruestReturn/${id}`,{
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
      fetchReturn();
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
            <Box display="flex" alignItems="center">
              <IconButton 
                onClick={() => navigate(-1)}
                sx={{
                  color: 'white',
                  mr: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                <ArrowBack />
              </IconButton>
              <Typography variant="h5">Audit Trust Return Detail</Typography>
             
            </Box>
          }
          sx={{ 
            backgroundColor: '#2d3436',
            color: 'white',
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
            {renderField("Trust Return Id", exhibit.exhibittrustreturn_id_new, exhibit.exhibittrustreturn_id_old)}
            {renderField("Trust Id", exhibit.trust_exhibit_id_new, exhibit.trust_exhibit_id_old)}
            {renderField("Item Id", exhibit.item_id_new, exhibit.item_amount_old)}
            {renderField("Phone Number", exhibit.registration_number_new, exhibit.registration_number_old)}
            {renderField("Return Date", exhibit.returned_date_new, exhibit.returned_date_old)}
            {renderField("Description", exhibit.description_new, exhibit.description_old)}
            {renderField("Reciever Name", exhibit.item_amount_new, exhibit.item_amount_old)}

              {renderField(
              "Reciever Full Name", 
              getFullName(
                exhibit.receiver_first_name_new,
                exhibit.receiver_last_name_new,
                // exhibit.investigatorlname_new
              ),
              getFullName(
                exhibit.receiver_first_name_old,
                exhibit.receiver_last_name_old,
                // exhibit.investigatorlname_old
              )
            )}
            
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AuditTrustReturnDetail ;
interface TrustReturnAudit {
  exhibittrustreturn_id_new: number ;
  description_new: string ;
  item_id_new: string ;
  receiver_first_name_new: string ;
  receiver_last_name_new: string ;
  registration_number_new: string;
  item_amount_new: number ;
  returned_date_new: string ; // ISO string
  status_new: string ;
  trust_exhibit_id_new: number ;

  exhibittrustreturn_id_old: number ;
  description_old: string ;
  item_id_old: string;
  receiver_first_name_old: string ;
  receiver_last_name_old: string ;
  registration_number_old: string ;
  item_amount_old: number ;
  returned_date_old: string ; // stored as string
  status_new_old: string ;
  trust_exhibit_id_old: number ;

  currentuser: string;
  machinename: string;
  action: string;
  actiondate: string; // ISO string
}


