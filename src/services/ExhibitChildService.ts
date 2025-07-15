import axios from "axios";

const API_URL = "http://localhost:9191/adminuser/exhibitChild"; // Update API URL if needed

// API Response Structure
interface ApiResponse<T> {
  message: string;
  data: T;
}

export interface ChildExhibit {
  exhibitId: string;
  description: string;
  model: string;
  receivedAmount: number;
  motorNumber: string;
  chassisNumber: string;
  unit: string;
  status: string;
  id?: string; // Auto-generated ID
}

// Get all exhibit requests
export const getAllChild = async (): Promise<ChildExhibit[]> => {
  try {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (role !== "ADMIN") {
      throw new Error("Only Admin can update child exhibit status");
    }
    const response = await axios.get<ApiResponse<ChildExhibit[]>>(
      `${API_URL}/all`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.data;
  } catch (error) {
    console.error("Error fetching exhibit requests:", error);
    throw error;
  }
};

// Get a specific exhibit request by ID
export const getChildById = async (id: number): Promise<ChildExhibit> => {
  try {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (role !== "ADMIN") {
      throw new Error("Only Admin can update child exhibit status");
    }
    const response = await axios.get<ApiResponse<ChildExhibit>>(
      `${API_URL}/${id}/child`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.data;
  } catch (error) {
    console.error(`Error fetching exhibit request with ID ${id}:`, error);
    throw error;
  }
};

export const getChildExhibitsByExhibitId = async (exhibitId: string) => {
  try {
    const token = localStorage.getItem("token");
   
    const response = await axios.get(`${API_URL}/${exhibitId}/byexhibit`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error) {
    console.error(
      `Child exhibits not found this by exhibit ID ${exhibitId}:`,
      error
    );
    throw error;
  }
};
export const addChild = async (newChildExhibit: any) => {
  try {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (role !== "ADMIN") {
      throw new Error("Only Admin can update child exhibit status");
    }
    const response = await axios.post(
      "http://localhost:9191/admin/exhibitChild/add",
      newChildExhibit,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error adding child exhibit:", error);
    throw new Error("Failed to add child exhibit.");
  }
};

// Update an existing exhibit request
export const updateChild = async (
  id: number,
  child: ChildExhibit
): Promise<ChildExhibit> => {
  try {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (role !== "ADMIN") {
      throw new Error("Only Admin can update child exhibit status");
    }
    const response = await axios.put<ApiResponse<ChildExhibit>>(
      `${API_URL}/${id}/update`,
      child,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.data;
  } catch (error) {
    console.error(`Error updating exhibit request with ID ${id}:`, error);
    throw error;
  }
};

// Delete an exhibit request by ID
export const deleteChild = async (id: number): Promise<void> => {
  try {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (role !== "ADMIN") {
      throw new Error("Only Admin can update child exhibit status");
    }
    await axios.delete(`${API_URL}/${id}/delete`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    console.error(`Error deleting exhibit request with ID ${id}:`, error);
    throw error;
  }
};
