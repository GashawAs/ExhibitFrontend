import { AuthUtils } from '../utils/AuthUtils';

export const useAuth = () => {
  return {
    isAuthenticated: AuthUtils.isAuthenticated,
    hasRole: AuthUtils.hasRole,
    hasPermission: AuthUtils.hasPermission,
    hasAnyRole: AuthUtils.hasAnyRole,
    hasAnyPermission: AuthUtils.hasAnyPermission
  };
};