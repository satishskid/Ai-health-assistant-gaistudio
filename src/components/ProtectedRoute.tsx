import React, { useEffect, useState } from 'react';
import { isAuthenticated, hasRole, hasAnyRole, verifyToken, loadCurrentUser } from '../services/authService';
import { UserRole, AppStage } from '../types';
import { ROLE_PERMISSIONS } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  allowedStages?: AppStage[];
  fallback?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles,
  allowedStages,
  fallback = <div className="p-8 text-center">Loading...</div>
}) => {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthorization = async () => {
      // First check if user is authenticated
      if (!isAuthenticated()) {
        setIsAuthorized(false);
        setIsLoading(false);
        return;
      }

      // Verify token with server
      try {
        const user = await verifyToken();
        if (!user) {
          setIsAuthorized(false);
          setIsLoading(false);
          return;
        }

        // Check role requirements
        if (requiredRoles && requiredRoles.length > 0) {
          const hasRequiredRole = hasAnyRole(requiredRoles);
          if (!hasRequiredRole) {
            setIsAuthorized(false);
            setIsLoading(false);
            return;
          }
        }

        // Check stage permissions
        if (allowedStages && allowedStages.length > 0) {
          const currentUser = loadCurrentUser();
          if (currentUser) {
            const userPermissions = ROLE_PERMISSIONS[currentUser.role as UserRole] || [];
            const hasPermission = allowedStages.some(stage => userPermissions.includes(stage));
            if (!hasPermission) {
              setIsAuthorized(false);
              setIsLoading(false);
              return;
            }
          }
        }

        // If we get here, user is authorized
        setIsAuthorized(true);
      } catch (error) {
        console.error('Authorization check failed:', error);
        setIsAuthorized(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthorization();
  }, [requiredRoles, allowedStages]);

  if (isLoading) {
    return <>{fallback}</>;
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">
            You don't have permission to access this resource. Please log in with appropriate credentials.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;