import { Button, MenuItem, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import {
  addTrustExhibit,
  getAllTrustExhibits,
} from "../../services/TrustService"; // You may need to update these services
import "./trust.scss";
interface TrustExhibit {
  id: string;
  ownerFname: string;
  ownerLname: string;
  registrationNumber: string;
  registeredDate: string;
  itemName: string;
  itemId: string;
  itemAmount: string;
  description: string;
  investigationOffice: string;
}
const currentDate = new Date().toISOString().split("T")[0]; // Get current date in YYYY-MM-DD format
const Trust = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<TrustExhibit[]>([]);
  const [formData, setFormData] = useState<TrustExhibit>({
    id: "",
    ownerFname: "",
    ownerLname: "",
    registrationNumber: "",
    investigationOffice: "",
    registeredDate: "",
    itemName: "",
    itemId: "",
    itemAmount: "",
    description: "",
  });
  // Error states for validation
  const [errors, setErrors] = useState({
    ownerFname: "",
    ownerLname: "",
    itemName: "",
    registrationNumber: "",
    itemAmount: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getAllTrustExhibits(); // Update this to fetch TrustExhibit data
      setRows(data);
    } catch (error) {
      console.error("Error loading exhibits", error);
    }
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Reset error for the field being changed
    setErrors({ ...errors, [name]: "" });
    // Validation for Owner First Name, Owner Last Name, and Item Name (only letters)
    if (name === "ownerFname" || name === "ownerLname" || name === "itemName") {
      if (value || value === "") {
        setFormData({ ...formData, [name]: value });
      } else {
        setErrors({ ...errors, [name]: "Please enter letters only" });
      }
    }
    // Validation for Registration Number and Item Amount (only numbers)
    else if (name === "itemAmount") {
      if (/^\d*\.?\d*$/.test(value) || value === "") {
        setFormData({ ...formData, [name]: value });
      } else {
        setErrors({ ...errors, [name]: "Please enter a valid number" });
      }
    }
    // For other fields, update normally
    else {
      setFormData({ ...formData, [name]: value });
    }
  };
  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Check for any errors before submitting
    if (Object.values(errors).some((error) => error)) {
      return; // Prevent submission if there are errors
    }
    try {
      const newExhibit = await addTrustExhibit(formData); // Update this to use the correct service for TrustExhibit
      setRows([newExhibit]); // Update state with the new exhibit
      setFormData({
        id: "",
        ownerFname: "",
        ownerLname: "",
        registrationNumber: "",
        registeredDate: "",
        itemName: "",
        itemId: "",
        itemAmount: "",
        description: "",
        investigationOffice: "",
      });
      navigate("/allTrust"); // Update this to navigate to the correct page
    } catch (error) {
      console.error("Error saving exhibit", error);
    }
  };
  return (
    <div className="exhibit-form">
      <form onSubmit={handleSave} className="user-form">
        <h2>Add New Trust</h2>
        <div className="grid-form">
          <TextField
            className="input"
            label="Owner First Name"
            name="ownerFname"
            value={formData.ownerFname}
            onChange={handleChange}
            required
            error={!!errors.ownerFname} // Show error state
            helperText={errors.ownerFname} // Show error message
          />
          <TextField
            select
            className="input"
            label="Investigation Office"
            name="investigationOffice"
            value={formData.investigationOffice}
            onChange={handleChange}
            required
          >
            <MenuItem value="Office 1">Office 1</MenuItem>
            <MenuItem value="Office 2">Office 2</MenuItem>
            <MenuItem value="Office 3">Office 3</MenuItem>
          </TextField>

          <TextField
            className="input"
            label="Owner Last Name"
            name="ownerLname"
            value={formData.ownerLname}
            onChange={handleChange}
            required
            error={!!errors.ownerLname} // Show error state
            helperText={errors.ownerLname} // Show error message
          />
          <TextField
            className="input"
            label="Registration Number"
            name="registrationNumber"
            value={formData.registrationNumber}
            onChange={handleChange}
            required
            error={!!errors.registrationNumber} // Show error state
            helperText={errors.registrationNumber} // Show error message
          />
          <TextField
            className="input"
            label="Item Name"
            name="itemName"
            value={formData.itemName}
            onChange={handleChange}
            required
            error={!!errors.itemName} // Show error state
            helperText={errors.itemName} // Show error message
          />
          <TextField
            className="input"
            label="Item ID"
            name="itemId"
            value={formData.itemId}
            onChange={handleChange}
            required
          />
          <TextField
            className="input"
            label="Item Amount"
            name="itemAmount"
            value={formData.itemAmount}
            onChange={handleChange}
            required
            error={!!errors.itemAmount} // Show error state
            helperText={errors.itemAmount} // Show error message
          />
          <TextField
            className="input"
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
          />
          <TextField
            className="input"
            label="Registered Date"
            type="date"
            name="registeredDate"
            value={formData.registeredDate}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: currentDate }} // Set max date to today
            onKeyDown={(e) => e.preventDefault()}
            required
          />
        </div>
        <Button
          className="btn"
          type="submit"
          variant="contained"
          color="success"
        >
          Save
        </Button>
      </form>
    </div>
  );
};
export default Trust;
