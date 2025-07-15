
import { GridColDef } from "@mui/x-data-grid";
import "./add.scss";
import { useState } from "react";
import axios from "axios";
import { Form } from "react-router-dom";
type Props = {
    slug: string;
    columns: GridColDef[];
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    onCategoryAdded: () => void; // New prop to trigger data refresh after adding user
};
const Add = (props: Props) => {
    // State to hold form data
    const [formData, setFormData] = useState<{ [key: string]: any }>({
        email: '',
        userName: '',
        password: '',
        role: 'User ', // default
        fullName: '',
        status: 'Active',
        photo: '' // default
    });
    const [error, setError] = useState<{ [key: string]: string }>({});
    const [successMessage, setSuccessMessage] = useState<string | null>(null); // State for success message
    // Handle file input change
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0].name // Get the first selected file
        if (file) {
            setFormData((prev) => ({
                ...prev,
                photo: file, // Update the photo state
            }));
        }
    };
    // Handle input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
            // Make the POST request
            await axios.post('http://localhost:9191/category/add', data);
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
                <span className="close" onClick={() => props.setOpen(false)}>X</span>
                <h1>Add new {props.slug}</h1>
                <Form onSubmit={handleSubmit}>
                    {props.columns.filter(item => item.field !== "id" && item.field !== "img")
                        .map(column => (
                            <div className="item" key={column.field}>
                                <label>{column.headerName}</label>
                                {column.field === "role" ? (
                                    <select className="selectOption"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                    >
                                        <option value="Admin">Admin</option>
                                        <option value="User ">User </option>
                                        <option value="Requester">Requester</option>
                                    </select>
                                ) : column.field === "status" ? (
                                    <select
                                        className="selectOption"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange} //


                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                ) : column.field === "photo" ? ( // Add file input for photo
                                    <input
                                        type="file"
                                        name="photo"
                                        accept="image/*" // Accept only image files
                                        onChange={handleFileChange} // Handle file input change
                                    />
                                ) : (
                                    <input
                                        type={column.type}
                                        name={column.field}
                                        placeholder={column.headerName}
                                        onChange={handleChange}
                                    />
                                )}
                            </div>
                        ))}
                    <button type="submit">Send</button>
                </Form>
                {successMessage && <div className={isError ? "error-message" : "success-message"}>
                {successMessage}</div>} {/* Display success message */}
            </div>
        </div>
    );
};

export default Add;