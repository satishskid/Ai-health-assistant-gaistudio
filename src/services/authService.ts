import { User, UserRegistration, UserLogin, AuthResponse, UserRole } from '../types';

const AUTH_API_BASE = '/api/auth'; // Relative URL for the auth API

/**
 * Registers a new user
 * @param userData User registration data
 * @returns AuthResponse with user and token
 */
export const registerUser = async (userData: UserRegistration): Promise<AuthResponse> => {
  const response = await fetch(`${AUTH_API_BASE}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Registration failed');
  }

  const data: AuthResponse = await response.json();
  // Save to localStorage for persistence
  localStorage.setItem('authToken', data.token);
  localStorage.setItem('currentUser', JSON.stringify(data.user));
  
  return data;
};

/**
 * Logs in a user
 * @param credentials User login credentials
 * @returns AuthResponse with user and token
 */
export const loginUser = async (credentials: UserLogin): Promise<AuthResponse> => {
  const response = await fetch(`${AUTH_API_BASE}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Login failed');
  }

  const data: AuthResponse = await response.json();
  // Save to localStorage for persistence
  localStorage.setItem('authToken', data.token);
  localStorage.setItem('currentUser', JSON.stringify(data.user));
  
  return data;
};

/**
 * Logs out the current user
 */
export const logoutUser = async (): Promise<void> => {
  const token = loadAuthToken();
  if (token) {
    try {
      await fetch(`${AUTH_API_BASE}/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error('Logout API call failed:', error);
    }
  }
  
  // Clear localStorage regardless of API call success
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
};

/**
 * Loads the current user from localStorage
 * @returns User object or null if not logged in
 */
export const loadCurrentUser = (): User | null => {
  try {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error("Error loading current user from local storage:", error);
    return null;
  }
};

/**
 * Loads the auth token from localStorage
 * @returns Token string or null if not logged in
 */
export const loadAuthToken = (): string | null => {
  try {
    return localStorage.getItem('authToken');
  } catch (error) {
    console.error("Error loading auth token from local storage:", error);
    return null;
  }
};

/**
 * Checks if a user is authenticated
 * @returns boolean indicating if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return !!loadAuthToken() && !!loadCurrentUser();
};

/**
 * Checks if the current user has a specific role
 * @param role The role to check for
 * @returns boolean indicating if user has the specified role
 */
export const hasRole = (role: UserRole): boolean => {
  const user = loadCurrentUser();
  return user ? user.role === role : false;
};

/**
 * Checks if the current user has any of the specified roles
 * @param roles Array of roles to check for
 * @returns boolean indicating if user has any of the specified roles
 */
export const hasAnyRole = (roles: UserRole[]): boolean => {
  const user = loadCurrentUser();
  return user ? roles.includes(user.role) : false;
};

/**
 * Verifies the current user's token with the server
 * @returns User object if token is valid, null otherwise
 */
export const verifyToken = async (): Promise<User | null> => {
  const token = loadAuthToken();
  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${AUTH_API_BASE}/verify`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      // Token is invalid, clear local storage
      logoutUser();
      return null;
    }

    const data = await response.json();
    // Update local storage with fresh user data
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    return data.user;
  } catch (error) {
    console.error("Error verifying token:", error);
    return null;
  }
};