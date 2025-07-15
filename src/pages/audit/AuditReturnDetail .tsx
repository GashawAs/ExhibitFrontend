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


const AuditReturnDetail : React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [exhibit, setExhibit] = useState<ReturnAudit | null>(null);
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
    
      const fetchReturn = async () => {
        try {
          setLoading(true);
          setError(null);
          const token = localStorage.getItem("token");
          const response = await fetch(`http://localhost:9191/admin/auditExhibit/exhibitReturn/${id}`,{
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
                  color: '#e8cd89',
                  mr: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                <ArrowBack />
              </IconButton>
              <Typography variant="h5">Audit Return Detail</Typography>
             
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
            {renderField("Return ID", exhibit.exhibitreturn_id_new, exhibit.exhibitreturn_id_old)}
            {renderField("Organization Name", exhibit.organizationname_new, exhibit.organizationname_old)}
            {renderField("Phone Number", exhibit.phone_no_new, exhibit.phone_no_old)}
            {renderField("Return Date", exhibit.returndate_new, exhibit.returndate_old)}
            {renderField("Description", exhibit.description_new, exhibit.description_old)}
            {renderField("Reciever Name", exhibit.receivername_new, exhibit.receivername_old)}
            {renderField("Deligation Number", exhibit.deligationno_new, exhibit.deligationno_old)}
            {renderField("is Deligate", exhibit.isdeligated_new, exhibit.isdeligated_old)}
            {renderField("Address", exhibit.address_new, exhibit.address_old)}
            {renderField("Kebelie ", exhibit.kebele_new, exhibit.kebele_old)}
            {renderField("Return Type", exhibit.returntype_new, exhibit.returntype_old)}
            {renderField("Witness", exhibit.witness_new, exhibit.witness_old)}
            {renderField("Profession", exhibit.profession_new, exhibit.profession_old)}
            {renderField("Exhibit Id", exhibit.exhibit_id_new, exhibit.exhibit_id_old)}

              {/* {renderField(
              "Investigator Full Name", 
              getFullName(
                exhibit.investigatorfname_new,
                exhibit.investigatormname_new,
                exhibit.investigatorlname_new
              ),
              getFullName(
                exhibit.investigatorfname_old,
                exhibit.investigatormname_old,
                exhibit.investigatorlname_old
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

export default AuditReturnDetail ;
interface ReturnAudit {
  exhibitreturn_id_new: number;
  address_new: string;
  deligationno_new: string;
  description_new: string;
  isdeligated_new: string;
  kebele_new: string;
  organizationname_new: string;
  phone_no_new: string;
  profession_new: string;
  receivername_new: string;
  returndate_new: string;
  returntype_new: string;
  status_new: string;
  witness_new: string;
  exhibit_id_new: number;
  // Old values
  exhibitreturn_id_old: number;
  address_old: string;
  deligationno_old: string;
  description_old: string;
  isdeligated_old: string;
  kebele_old: string;
  organizationname_old: string;
  phone_no_old: string;
  profession_old: string;
  receivername_old: string;
  returndate_old: Date;
  returntype_old: string;
  status_old: string;
  witness_old: string;
  exhibit_id_old: number;
  // Child returns
  // returnChildren?: ReturnChildAudit[];
  currentuser: string;
  machinename: string;
  action: string;
  actiondate: string;
}


