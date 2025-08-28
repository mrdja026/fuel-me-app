"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from "react";
import {
  apiClient,
  User,
  LoginCredentials,
  RegisterCredentials,
} from "@/lib/api";
import { AuthState, AuthStorage, isTokenExpired } from "@/lib/auth";
import { Permission, RoleName } from "@/lib/permissions";

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
  hasPermission: (permission: Permission) => boolean;
  isRole: (role: RoleName) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_USER"; payload: { user: User; token: string } }
  | { type: "SET_ERROR"; payload: string }
  | { type: "CLEAR_ERROR" }
  | { type: "LOGOUT" }
  | {
      type: "INITIALIZE";
      payload: { user: User | null; token: string | null };
    };

const initialState: AuthState & { error: string | null } = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

function authReducer(
  state: AuthState & { error: string | null },
  action: AuthAction
): AuthState & { error: string | null } {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };

    case "SET_USER":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case "SET_ERROR":
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case "CLEAR_ERROR":
      return { ...state, error: null };

    case "LOGOUT":
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };

    case "INITIALIZE":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: !!action.payload.user && !!action.payload.token,
        isLoading: false,
      };

    default:
      return state;
  }
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth state from localStorage
  useEffect(() => {
    const token = AuthStorage.getToken();
    const user = AuthStorage.getUser();

    if (token && user && !isTokenExpired(token)) {
      dispatch({ type: "INITIALIZE", payload: { user, token } });
    } else {
      // Clear invalid/expired data
      AuthStorage.clearAll();
      dispatch({ type: "INITIALIZE", payload: { user: null, token: null } });
    }
  }, []);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({ type: "CLEAR_ERROR" });

      const response = await apiClient.login(credentials);

      // Store auth data
      AuthStorage.setToken(response.token);
      AuthStorage.setUser(response.user);

      dispatch({
        type: "SET_USER",
        payload: { user: response.user, token: response.token },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Login failed";
      dispatch({ type: "SET_ERROR", payload: errorMessage });
      throw error;
    }
  };

  const register = async (credentials: RegisterCredentials): Promise<void> => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      dispatch({ type: "CLEAR_ERROR" });

      const response = await apiClient.register(credentials);

      // Store auth data
      AuthStorage.setToken(response.token);
      AuthStorage.setUser(response.user);

      dispatch({
        type: "SET_USER",
        payload: { user: response.user, token: response.token },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Registration failed";
      dispatch({ type: "SET_ERROR", payload: errorMessage });
      throw error;
    }
  };

  const logout = (): void => {
    AuthStorage.clearAll();
    dispatch({ type: "LOGOUT" });
  };

  const clearError = (): void => {
    dispatch({ type: "CLEAR_ERROR" });
  };

  const hasPermission = (permission: Permission): boolean => {
    return state.user?.role?.permissions?.includes(permission) || false;
  };

  const isRole = (role: RoleName): boolean => {
    return state.user?.role?.name === role;
  };

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    clearError,
    hasPermission,
    isRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
