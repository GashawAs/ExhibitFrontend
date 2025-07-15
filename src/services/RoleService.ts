import axios from "axios";
import notify from "../components/notification/notify";

const API_URL = "http://localhost:9191/admin";  

export interface RoleModel { 
  description: string;
}

// Add a new user
export const addRole = async (requestData: RoleModel) => { 
  try { 
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    // Return early if not admin
    if (role !== 'ADMIN' || !token) {
      const errorMessage = 'You are not authorized to access this resource';
      notify.error(errorMessage); // Show notification first
      return { 
        success: false, 
        message: errorMessage
      };
    }

    const response:any = await axios.post(`${API_URL}/add`, requestData ,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
);
    console.log("Response Data:", response.data);
    response.data.message = "Data Saved";
    return response.data;
  } catch (err: unknown) { 
    if (axios.isAxiosError(err)) {
      return err.response?.data;
    } else {
      console.error("Unexpected error:", err);
    }
    throw err; 
  } 
};

// Get all users
export const getAllRole = async () => { 
  try { 
        const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    // Return early if not admin
    if (role !== 'ADMIN' || !token) {
      const errorMessage = 'Unauthorized - ADMIN access required';
      notify.error(errorMessage); // Show notification first
      return { 
        success: false, 
        message: errorMessage
      };
    }
    const response = await axios.get(`${API_URL}/role/all`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
);
    console.log("hi :" + response);
    return response.data;
  } catch (error) { 
    console.error("Error fetching role:", error); 
    throw error; 
  } 
}; 


export const deleteRole = async (id:number) => { 
  try {    
        const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    // Return early if not admin
    if (role !== 'ADMIN' || !token) {
      const errorMessage = 'Unauthorized - ADMIN access required';
      notify.error(errorMessage); // Show notification first
      return { 
        success: false, 
        message: errorMessage
      };
    }
    const response = await axios.delete(`${API_URL}/role/${id}/delete`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
);
    window.location.reload();
    return response.data;
  } catch (error) { 
    console.error("Error fetching role:", error); 
    throw error; 
  } 
  
}; 


