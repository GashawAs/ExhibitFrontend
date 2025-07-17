import axios from "axios";
import { Key } from "react";
import notify from "../components/notification/notify";

const API_URL = "http://localhost:9191/";  

export interface CategoryModel {
  id: Key | null | undefined; 
  description: string;
}

// Add a new user
export const addUser = async (requestData: CategoryModel) => { 
  try { 
const token =localStorage.getItem('token')
    const role = localStorage.getItem('role');
    // Return early if not admin
    if (role !== 'ADMIN' || !token) {
      const errorMessage = 'You are not authorized to access this resource';
      console.error(errorMessage);
      notify.error(errorMessage) // Show notification first
      return { 
        success: false, 
        message: errorMessage
      };
    }

    const response:any = await axios.post(`${API_URL}/admin/category/add`, requestData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    console.log("Response Data:", response.data);
    console.log("Status Code:", response.status);
    console.log("Status Text:", response.statusText);
    response.data.message = "Data Saved";
    return response.data;
  } 
  catch (err: unknown) { 
    if (axios.isAxiosError(err)) {
      return err.response?.data;
    } else {
      console.error("Unexpected error:", err);
    }
    throw err; 
  }
};

// Get all users
export const getAllCategory = async () => { 
  try { 
const token =localStorage.getItem('token')
    const response = await axios.get(
          "http://localhost:9191/adminuser/category/all",
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    console.log("hi :" + response);
    return response.data;
  } catch (error) { 
    console.error("Error fetching category:", error); 
    throw error; 
  } 
}; 


export const deletecategory = async (id:number) => { 
  try {    
const token =localStorage.getItem('token')
    const role = localStorage.getItem('role');
    // Return early if not admin
    if (role !== 'ADMIN' || !token) {
      const errorMessage = 'You are not authorized to access this resource';
      console.error(errorMessage); // Show notification first
      return {
        success: false,
        message: errorMessage
      };
    }

    const response = await axios.delete(`${API_URL}/admin/category/category/${id}/delete`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    window.location.reload();
    return response.data;
  } catch (error) { 
    console.error("Error fetching category:", error); 
    throw error; 
  } 
  
}; 


