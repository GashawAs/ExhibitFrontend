import { GridColDef } from "@mui/x-data-grid";
import "./add.scss";
import { useState } from "react";
import axios from "axios";
type Props = {
    slug: string;
    columns: GridColDef[];
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    onUserAdded: () => void; // Corrected prop name
};
interface AddRoleI {
    description: string;
    resourcename: string;
    privilegename: string;
}
const AddRole = (props: Props) => {
    // State to hold form data
    const [formData, setFormData] = useState<AddRoleI>({
        description: '',
        resourcename: '',
        privilegename: '',
    });
    const [successMessage, setSuccessMessage] = useState<string | null>(null); // State for success message
    const [errorMessage, setErrorMessage] = useState<string | null>(null); // State for error message

    // Handle input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };
    const validateForm = () => {
        if (!formData.description || !formData.resourcename || !formData.privilegename) {
            setErrorMessage("All fields are required!");
            return false;
        }
        return true;
    };
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage(null); // Clear previous error message
        if (!validateForm()) {
            return; // Stop form submission if validation fails
        }
        const exists = await checkIfExists();
        console.log("the value of exists is  : " + exists);
        
        if (!exists) {
             addRole();
        }
    };
    const checkIfExists = async () => {
        try {
            const response = await axios.get('http://localhost:9191/role/count', {
                params: {
                    description: formData.description,
                    privilegename: formData.privilegename,
                    resourcename: formData.resourcename
                }
            });
            if (response.data.data > 0) {
                setErrorMessage("Role already exists. Please enter a different role!");
                
                setTimeout(() => {
                    setSuccessMessage(null); // Clear success message
                    props.setOpen(false);
                    props.onUserAdded(); // Trigger data refresh
                }, 1000);
                return true; // Role exists
            }
            return false; // Role does not exist
        } catch (error) {
            console.error('Error checking existing roles:', error);
            setErrorMessage('Error checking existing roles');
            return false;
        }
    };
    const addRole = async () => {
        try {
            await axios.post('http://localhost:9191/role/add', formData, {
                headers: {
                    'Content-Type': 'application/json', // Set the content type to JSON
                },
            });
            setSuccessMessage("Data saved successfully!");
            setTimeout(() => {
                setSuccessMessage(null); // Clear success message
                props.setOpen(false);
                props.onUserAdded(); // Trigger data refresh
            }, 1000);
        } catch (error) {
            console.error('Error adding role:', error);
            setErrorMessage('Error adding role');
        }
    };

    return (
        <div className="add">
            <div className="modal">
                <span className="close" onClick={() => props.setOpen(false)}>X</span>
                <h1>Add new {props.slug}</h1>
                <form onSubmit={handleSubmit}>
                    {props.columns.filter(item => item.field !== "id" && item.field !== "img")
                        .map(column => (
                            <div className="item" key={column.field}>
                                <label>{column.headerName}</label>
                                
                                {/* Add condition for specific fields */}
                                {column.field === "description" ? (
                                    <input
                                        type="text"
                                        name="description"
                                        placeholder="Enter description"
                                        value={formData.description}
                                        onChange={handleChange}
                                    />
                                ) : column.field === "resourcename" ? (
                                    <select
                                        name="resourcename"
                                        value={formData.resourcename}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Resource</option>
                                        <option value="ExhibitRequest">ExhibitRequest</option>
                                        <option value="Exhibit">Exhibit</option>
                                        <option value="User">User</option>
                                        <option value="ExhibitReturn">ExhibitReturn</option>
                                        <option value="Address">Address</option>
                                    </select>
                                ) : column.field === "privilegename" ? (
                                    <select
                                        name="privilegename"
                                        value={formData.privilegename}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Privilege</option>
                                        <option value="read">Read</option>
                                        <option value="write">Write</option>
                                        <option value="update">Update</option>
                                        <option value="delete">Delete</option>
                                    </select>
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
                </form>
                {successMessage && <div className="success-message">{successMessage}</div>} {/* Display success message */}
                {errorMessage && <div className="error-message">{errorMessage}</div>} {/* Display error message */}
            </div>
        </div>
    );
};
export default AddRole;
