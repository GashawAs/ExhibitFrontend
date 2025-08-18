import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  sub: string;
  roles: string[];
  permissions: string[];
  exp: number;
}

export const AuthUtils = {
  getToken: () => {
    return localStorage.getItem("token");
  },

  getDecodedToken: (): DecodedToken | null => {
    const token = AuthUtils.getToken();
    if (!token) return null;
    try {
      return jwtDecode(token);
    } catch {
      return null;
    }
  },

  hasRole: (roleName: string): boolean => {
    const decoded = AuthUtils.getDecodedToken();
    if (!decoded) return false;
    return decoded.roles.some(role => 
      role.toLowerCase() === roleName.toLowerCase()
    );
  },

  hasPermission: (permissionName: string): boolean => {
    const decoded = AuthUtils.getDecodedToken();
    if (!decoded) return false;
    return decoded.permissions.some(permission => 
      permission.toLowerCase() === permissionName.toLowerCase()
    );
  },

  hasAnyRole: (roles: string[]): boolean => {
    return roles.some(role => AuthUtils.hasRole(role));
  },

  hasAnyPermission: (permissions: string[]): boolean => {
    return permissions.some(permission => AuthUtils.hasPermission(permission));
  },

  isAuthenticated: (): boolean => {
    const decoded = AuthUtils.getDecodedToken();
    if (!decoded) return false;
    return decoded.exp * 1000 > Date.now();
  }
};