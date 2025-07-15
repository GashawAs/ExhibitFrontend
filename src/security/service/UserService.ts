import axios from "axios";

interface ReqRes {
  token?: string;
  refreshToken?: string;
  role?: string;
  message?: string;
  statusCode?: number;
  email?: string;
  name?: string;
  userId?: number;
  ourUsersList?: User[];
}

interface User {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
  password?: string;
  username: string;
}

class UserService {
  private static BASE_URL = "http://localhost:9191";

  static async login(email: string, password: string): Promise<ReqRes> {
    try {
      const response = await axios.post<ReqRes>(
        `${UserService.BASE_URL}/auth/login`,
        { email, password }
      );

      // Save tokens and role in sessionStorage
      sessionStorage.setItem("token", response.data.token || "");
      sessionStorage.setItem("refreshToken", response.data.refreshToken || "");
      sessionStorage.setItem("role", response.data.role || "");

      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.message || "Login failed");
      } else {
        throw new Error("Network error occurred");
      }
    }
  }

  static async register(userData: User): Promise<ReqRes> {
    try {
const token = sessionStorage.getItem("token");
      if (!token) {
        throw new Error("Unauthorized: No token found");
      }
      const response = await axios.post<ReqRes>(
        `${UserService.BASE_URL}/admin/register`,
        userData,
         {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.message || "Registration failed");
      } else {
        throw new Error("Network error occurred");
      }
    }
  }

  static async refreshToken(refreshToken: string): Promise<ReqRes> {
    try {
      const response = await axios.post<ReqRes>(
        `${UserService.BASE_URL}/auth/refresh`,
        { refreshToken }
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.message || "Token refresh failed");
      } else {
        throw new Error("Network error occurred");
      }
    }
  }

  static async getAllUsers(token: string): Promise<ReqRes> {
    try {
      const response = await axios.get<ReqRes>(
        `${UserService.BASE_URL}/admin/get-all-users`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.message || "Failed to fetch users");
      } else {
        throw new Error("Network error occurred");
      }
    }
  }

  static async getUserById(userId: number, token: string): Promise<ReqRes> {
    try {
      const response = await axios.get<ReqRes>(
        `${UserService.BASE_URL}/adminuser/get-users/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.message || "User not found");
      } else {
        throw new Error("Network error occurred");
      }
    }
  }

  static async getMyProfile(token: string): Promise<ReqRes> {
    try {
      const response = await axios.get<ReqRes>(
        `${UserService.BASE_URL}/adminuser/get-profile`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.message || "Failed to fetch profile");
      } else {
        throw new Error("Network error occurred");
      }
    }
  }

  static async updateUser(
    userId: number,
    userData: User,
    token: string
  ): Promise<ReqRes> {
    try {
      const response = await axios.put<ReqRes>(
        `${UserService.BASE_URL}/adminuser/update/${userId}`,
        userData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.message || "Update failed");
      } else {
        throw new Error("Network error occurred");
      }
    }
  }

  static async deleteUser(userId: number, token: string): Promise<ReqRes> {
    try {
      const response = await axios.delete<ReqRes>(
        `${UserService.BASE_URL}/admin/delete/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw new Error(error.response.data.message || "Deletion failed");
      } else {
        throw new Error("Network error occurred");
      }
    }
  }

  // Helper methods for authentication state
  static logout(): void {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("role");
  }

  static isAuthenticated(): boolean {
    const token = sessionStorage.getItem("token");
    return !!token;
  }

  static isAdmin(): boolean {
    const role = sessionStorage.getItem("role");
    return role === "ADMIN";
  }

  static isUser(): boolean {
    const role = sessionStorage.getItem("role");
    return role === "USER";
  }

  static adminOnly(): boolean {
    return this.isAuthenticated() && this.isAdmin();
  }

  static async getMyProfilee(token: string): Promise<{ name: string }> {
    try {
      const response = await axios.get<ReqRes>(
        `${UserService.BASE_URL}/adminuser/get-profile`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return {
        name: response.data.name || "Gashaw"
      };
    } catch (error) {
      console.error("Error fetching profile:", error);
      throw error;
    }
  }
}

export default UserService;