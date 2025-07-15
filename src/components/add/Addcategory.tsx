import { GridColDef } from "@mui/x-data-grid";
import "./add.scss";
import { useState } from "react";
import axios from "axios";
import { Form } from "react-router-dom";
import notify from "../notification/notify";
type Props = {
  slug: string;
  columns: GridColDef[];
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onCategoryAdded: () => void; // New prop to trigger data refresh after adding category
};


const AddCategory = (props: Props) => {
  // State to hold form data const [error, setError] = useState<{ [key: string]: string }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState<{ [key: string]: any }>({
    id: "",
    description: "",
  });
  // State for success message

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  // Handle form submission
  const [isError, setIsError] = useState<boolean>(false);
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(); // Create a FormData object
    // Append form data to FormData object
    for (const key in formData) {
      data.append(key, formData[key]);
    }
    try {

const token =localStorage.getItem('token')
const role = localStorage.getItem('role');
if( role !== 'ADMIN') {
  const errorMessage = 'You are not authorized to access this resource';
  console.error(errorMessage);
  setSuccessMessage(errorMessage); // Set error message
  notify.error(errorMessage); // Show notification first
  setIsError(true);
}
      // Make the POST request
      await axios.post("http://localhost:9191/admin/category/add", data,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setSuccessMessage("Data saved successfully!");
      setTimeout(() => {
        setSuccessMessage(null); // Clear success message
        setIsError(false); // Set to false when success
        props.setOpen(false);
        props.onCategoryAdded(); // Close the modal after 2 seconds
      }, 1000);
    } catch (error) {
      console.error("Error adding category:", error);
      setSuccessMessage("Error adding category. Please try again."); // Set error message
      setIsError(true);
    }
  };
  return (
    <div className="add">
      <div className="modal">
        <span className="close" onClick={() => props.setOpen(false)}>
          X
        </span>
        <h1>Add new {props.slug}</h1>
        <Form onSubmit={handleSubmit}>
            
  
            {props.columns.filter(item => item.field !== "id" )
            .map((column) => (
              <div className="item" key={column.field}>
                <input
                  type={column.type}
                  name={column.field}
                  placeholder={column.headerName}
                  onChange={handleChange}
                />
              </div>
            ))}
          <button type="submit">Send</button>
        </Form>
        {successMessage && (
          <div className={isError ? "error-message" : "success-message"}>
            {successMessage}
          </div>
        )}{" "}
        {/* Display success message */}
      </div>
    </div>
  );
};

export default AddCategory;
