import { useEffect, useState } from "react";
import { Button, MenuItem, TextField, Typography } from "@mui/material";
import "./request.scss";
import { addRequest, ExhibitRequest} from "../../services/RequestServices";
import { useNavigate } from "react-router-dom";
import { Save } from "@mui/icons-material";
import notify from "../../components/notification/notify";

const Request = () => {
  const [rows, setRows] = useState<ExhibitRequest[]>([]);

  const [formData, setFormData] = useState<ExhibitRequest>({
    id: "",
    description: "",
    dailyRef: "",
    cr: "",
    investigationOffice: "",
    requestDate: "",
    // status:"",
  });
  const [dateError, setDateError] = useState(false); // State for date validation error
  const investigationBureaus = [
    "Bureau of Criminal Investigations",
    "Financial Crimes Unit",
    "Cyber Crime Division",,
    "Forensic Science Division",
    "Special Investigations Unit"
  ];
  const navigate = useNavigate();
  
 
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Validate date when changing requestDate field
    if (name === 'requestDate') {
      const currentDate = getCurrentDate();
      setDateError(value > currentDate);
    }
    
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validate date before submission
    const currentDate = getCurrentDate();
    if (formData.requestDate > currentDate) {
      notify.error("Date cannot be greater than current date");
      return;
    }

    try {
      

    
      const newRequest:any = await addRequest(formData);
      setRows([...rows, newRequest]);
      setFormData({
        id: "",
        description: "",
        dailyRef: "",
        cr: "",
        investigationOffice: "",
        requestDate: "",
        // status:"",
      });
      notify.success("Exhibit request successfully registered.");
      navigate("/allrequest")
    } catch (error) {
      console.error("Error saving exhibit request", error);
    }
  };

  return (
    <div className="requestPage">
      <form onSubmit={handleSave} className="request-form">
        <Typography variant="h5"color="#12314d" align="center">Add Exhibit Request</Typography>

        <TextField
          className="input"
          label="Daily Ref"
          name="dailyRef"
          value={formData.dailyRef}
          onChange={handleChange}
          required
        />
        <TextField
          className="input"
          label="CR/NO"
          name="cr"
          value={formData.cr}
          onChange={handleChange}
          required
        />
       
        <TextField
          className="input"
          label="Investigation Office"
          name="investigationOffice"
          value={formData.investigationOffice}
          onChange={handleChange}
          select
          required
        >
          {investigationBureaus.map((bureau) => (
            <MenuItem key={bureau} value={bureau}>
              {bureau}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          className="input"
          label="Request Date"
          InputLabelProps={{ shrink: true }}
          type="date"
          name="requestDate"
          value={formData.requestDate}
          onChange={handleChange}
          required
          error={dateError}
          helperText={dateError ? "Date cannot be greater than current date" : ""}
          inputProps={{
            max: getCurrentDate() // Sets max selectable date to today
          }}
        />
        
        <TextField
          className="input"
          label="Description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          multiline
        rows={2}
          required
        />
        <Button
          className="btn"
          type="submit"
          variant="contained"
          color="success"
          startIcon={<Save/>}
          sx={{bgcolor:"#12314d"}}
        >
          Save
        </Button>
      </form>
    </div>
  );
};

export default Request;