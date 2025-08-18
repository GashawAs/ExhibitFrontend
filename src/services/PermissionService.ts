import axios from "axios";
import notify from "../components/notification/notify";

const API_URL = "http://localhost:9191/auth/permissions";

export interface PermissionModel {
  description: string;
}

export const addPermission = async (requestData: PermissionModel) => {
  try {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    if (role !== 'ADMIN' || !token) {
      const errorMessage = 'You are not authorized to access this resource';
      notify.error(errorMessage);
      return {
        success: false,
        message: errorMessage
      };
    }

    const response = await axios.post(`${API_URL}/create`, requestData,
       {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.data && typeof response.data === 'object') {
      (response.data as any).message = "Permission added successfully";
    }
    return response.data;
  } catch (err) {
    if (err && typeof err === 'object' && 'isAxiosError' in err) {
      return (err as any).response?.data;
    } else {
      console.error("Unexpected error:", err);
    }
    throw err;
  }
};
export const updatePermission = async (id: number, requestData: PermissionModel) => {
  try {
    const token = localStorage.getItem('token');
    
    // Verify token exists
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Add request logging
    console.log('Sending update request to:', `${API_URL}/${id}`, 'with data:', requestData);

    const response = await axios.put(`${API_URL}/${id}`, requestData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      // Add timeout and withCredentials if needed
      timeout: 10000,
      withCredentials: true
    });

    console.log('Update response:', response);

    return response.data;
  } catch (error) {
    // Enhanced error logging
    if (error && typeof error === 'object' && 'isAxiosError' in error) {
      if (error.response) {
        console.error('Update error response:', {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers
        });
      } else if (error.request) {
        console.error('Update error - no response received:', error.request);
      } else {
        console.error('Update error - request setup failed:', error.message);
      }
    }
    throw error;
  }
};
export const deletePermission = async (id: number) => {
  try {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    // if (role !== 'ADMIN' || !token) {
    //   const errorMessage = 'Unauthorized - ADMIN access required';
    //   notify.error(errorMessage);
    //   return {
    //     success: false,
    //     message: errorMessage
    //   };
    // }

    const response = await axios.delete(`${API_URL}/${id}`)
    //    {
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json'
    //   }
    // });
    
    return response.data;
  } catch (error) {
    console.error("Error fetching permissions:", error);
    throw error;
  }
}
export const getPermissions = async () => {
  try {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    // if (role !== 'ADMIN' || !token) {
    //   const errorMessage = 'Unauthorized - ADMIN access required';
    //   notify.error(errorMessage);
    //   return {
    //     success: false,
    //     message: errorMessage
    //   };
    // }

    const response = await axios.get(`${API_URL}/all`)
    //    {
    //   headers: {
    //     'Authorization': `Bearer ${token}`,
    //     'Content-Type': 'application/json'
    //   }
    // });
    
    return response.data;
  } catch (error) {
    console.error("Error fetching permissions:", error);
    throw error;
  }
 
};