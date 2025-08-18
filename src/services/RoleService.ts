import axios from "axios";
import notify from "../components/notification/notify";

const API_URL = "http://localhost:9191/auth/roles";

export interface RoleModel {
  id?: number;
  description: string;
}

export interface RoleDTO {
  id: number;
  description: string;
  permissions: string[];
}

// Create a new role
export const createRole = async (requestData: RoleModel) => {
  try {
    const token = localStorage.getItem('token');
    // const role =localStorage.getItem('role')
    if (!token) {
      notify.error('Authentication required');
      return;
    }

    const response = await axios.post(`${API_URL}/create`, requestData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    notify.success("Role created successfully");
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      notify.error(err.response?.data?.message || 'Error creating role');
    }
    throw err;
  }
};

// Get all roles
export const getAllRoles = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      notify.error('Authentication required');
      return;
    }

    const response = await axios.get(`${API_URL}/all`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    notify.error('Error fetching roles');
    throw error;
  }
};

// Update role
export const updateRole = async (id: number, role: RoleModel) => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      notify.error('Authentication required');
      return;
    }

    const response = await axios.put(`${API_URL}/${id}`, role, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    notify.success("Role updated successfully");
    return response.data;
  } catch (error) {
    notify.error('Error updating role');
    throw error;
  }
};

// Delete role
export const deleteRole = async (id: number) => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      notify.error('Authentication required');
      return;
    }

    await axios.delete(`${API_URL}/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    notify.success("Role deleted successfully");
  } catch (error) {
    notify.error('Error deleting role');
    throw error;
  }
};

// Assign permissions to role
export const assignPermissionsToRole = async (roleId: number, permissions: string[]) => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      notify.error('Authentication required');
      return;
    }

    const response = await axios.post(`${API_URL}/${roleId}/permissions`, permissions, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    notify.success("Permissions assigned successfully");
    return response.data;
  } catch (error) {
    notify.error('Error assigning permissions');
    throw error;
  }
};