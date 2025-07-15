
import axios from "axios";
const API_URL = "http://localhost:9191/admin/trusts"; 
export interface ExhibitTrust {
  id: string;
  ownerFname: string;
  ownerLname: string;
  registrationNumber: string;
  investigationOffice: string;
  registeredDate: string;
  itemName: string;
  itemId: string;
  itemAmount: string;
  status: string;
  description: string;
}
export const getAllTrustExhibits = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`${API_URL}/all`,{
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data.data; 
  } catch (error) {
    console.error("Error fetching trusts:", error);
    throw error;
  }
};
export const getAllTrustExhibit = async () => {
  try {
      const token = localStorage.getItem('token')
    const response = await axios.get(`${API_URL}/allNotReturned`,{
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data.data; 
  } catch (error) {
    console.error("Error fetching exhibit requests:", error);
    throw error;
  }
};
export const getTrustExhibitById = async (id?: string) => {
  try {
      const token = localStorage.getItem('token')
    const response = await axios.get(`${API_URL}/trusts/{id}/trust`,{
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data.data; 
  } catch (error) {
    console.error("Error fetching exhibit requests:", error);
    throw error;
  }
};
export const addTrustExhibit = async (requestData: ExhibitTrust) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post(`${API_URL}/add`, requestData,{
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data.data;
  } catch (error) {
    console.error("Error adding trust:", error);
    throw error;
  }
};
// Update an update Trust
export const updateTrustExhibit = async (id: string, requestData: ExhibitTrust) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`${API_URL}/${id}/update`, requestData,{
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data.data;
  } catch (error) {
    console.error("Error updating trust:", error);
    throw error;
  }
};
export const updateStatus = async (id: string, newStatus: string) => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${API_URL}/${id}/status?newStatus=${newStatus}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json",
        'Authorization': `Bearer ${token}`
       },
    });

    if (!response.ok) throw new Error("Failed to update status");

    const updatedTrust = await response.json();
    console.log("Status updated successfully:", updatedTrust);
  } catch (error) {
    console.error("Error updating status:", error);
  }
};
export const deleteTrust = async (id: string) => {    
  const confirmed = window.confirm("Are you sure you want to delete this user?");    
  if (!confirmed) {
    window.location.reload();
    return false;
  }
    try {
      const token = localStorage.getItem('token')
      await axios.delete(`${API_URL}/${id}/delete`,{
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      // window.location.reload(); // Reload the page
      return true;
    } catch (error) {
      console.error("Error deleting trust:", error);
      throw error;
    }
  };  
