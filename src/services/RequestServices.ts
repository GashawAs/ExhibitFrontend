import axios from "axios";
import { Exhibits } from "./ExhibitServices";
import notify from "../components/notification/notify";

const API_URL = "http://localhost:9191/admin/requestExhibit"; 

export interface ExhibitRequest {
  id: string;
  description: string;
  dailyRef: string;
  cr: string;
  investigationOffice: string;
  requestDate: string;
  status?:string;
}


export const getAllRequests = async () => {
  try {
    const token = localStorage.getItem('token');
    

    const response: any = await axios.get(`${API_URL}/all`,
       {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.data; 
  } catch (error) {
    console.error("Error fetching exhibit requests:", error);
    throw error;
  }
};

export const addRequest = async (requestData: ExhibitRequest) => {
  try {
    const token = localStorage.getItem('token');   

    const response:any = await axios.post(
      `http://localhost:9191/admin/requestExhibit/add`, 
      requestData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return { success: true, data: response.data.data };
  } catch (error:any ){
    console.error("Error adding exhibit request:", error);
    const errorMessage = error.response?.data?.message || 'Failed to add request';
    notify.error(errorMessage); // Show notification for API errors
    return { 
      success: false, 
      message: errorMessage 
    };
  }
};

// Update an exhibit request
export const updateRequest = async (id: string, requestData: ExhibitRequest) => {
  try {
     const token = localStorage.getItem('token');
    // const role = localStorage.getItem('role');

    //  if (role !== 'ADMIN' || !token) {
    //   const errorMessage = 'Unauthorized - ADMIN access required';
    //   notify.error(errorMessage); // Show notification first
    //   return { 
    //     success: false, 
    //     message: errorMessage
    //   };
    // }
    const response:any = await axios.put(`${API_URL}/${id}/update`, requestData,
       {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error updating exhibit request:", error);
    throw error;
  }
};

// Delete an exhibit request 
export const deleteRequest = async (id: string) => { 
 
    try {
       const token = localStorage.getItem('token');
    // const role = localStorage.getItem('role');

    //  if (role !== 'ADMIN' || !token) {
    //   const errorMessage = 'Unauthorized - ADMIN access required';
    //   notify.error(errorMessage); // Show notification first
    //   return { 
    //     success: false, 
    //     message: errorMessage
    //   };
    // }
      await axios.delete(`${API_URL}/${id}/delete`,
         {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
      );
      window.location.reload(); // Reload the page
      return true;
    } catch (error) {
      console.error("Error deleting exhibit request:", error);
      throw error;
    }
  };
  export const getExhibitByRequestId = async (requestId: string): Promise<Exhibits | null> => {
      try {
           const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');
  
      //  if (role !== 'ADMIN' || !token) {
      //   const errorMessage = 'Unauthorized - ADMIN access required';
      //   notify.error(errorMessage); // Show notification first
      //   return null;
      // }
        const response = await axios.get<Exhibits>(`${API_URL}/${requestId}/exhibits`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        return response.data || null;
      } catch (error) {
        console.error('Error fetching exhibit by request ID:', error);
        throw error;
      }
    };
  