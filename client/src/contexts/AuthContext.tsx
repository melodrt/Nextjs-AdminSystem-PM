"use client";

import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { useGetCurrentUserQuery } from "@/state/authApi";
import type { CurrentUser } from "@/state/authApi";

interface AuthContextType {
  user: CurrentUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  setUser: (user: CurrentUser | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUserState] = useState<CurrentUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const hasInitialized = useRef(false);

  // Estado para rastrear si hay token
  const [hasToken, setHasToken] = useState(() => 
    typeof window !== "undefined" && !!localStorage.getItem("authToken")
  );

  // Obtener usuario actual si hay token (deshabilitar refetch automático)
  const {
    data: currentUser,
    isLoading,
    error,
  } = useGetCurrentUserQuery(undefined, {
    skip: !hasToken,
    refetchOnMountOrArgChange: false,
    refetchOnFocus: false,
    refetchOnReconnect: false,
  });

  // Actualizar hasToken cuando cambia el localStorage
  useEffect(() => {
    const checkToken = () => {
      const token = typeof window !== "undefined" && !!localStorage.getItem("authToken");
      setHasToken(token);
    };
    
    checkToken();
    // Escuchar cambios en localStorage
    window.addEventListener("storage", checkToken);
    return () => window.removeEventListener("storage", checkToken);
  }, []);

  // Cargar usuario del localStorage al inicio (solo una vez)
  useEffect(() => {
    if (hasInitialized.current) return;
    
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("authToken");
      
      if (storedUser && storedToken) {
        try {
          const parsedUser = JSON.parse(storedUser);
          // Usar setUser para mantener consistencia
          setUserState(parsedUser);
          setIsAuthenticated(true);
          setHasToken(true);
        } catch (e) {
          console.error("Error al parsear usuario del localStorage:", e);
          localStorage.removeItem("authToken");
          localStorage.removeItem("user");
          setHasToken(false);
        }
      } else {
        setHasToken(false);
      }
      
      hasInitialized.current = true;
    }
  }, []);

  // Sincronizar con la respuesta del servidor
  useEffect(() => {
    if (currentUser) {
      setUserState(currentUser);
      setIsAuthenticated(true);
      // Actualizar localStorage con los datos del servidor
      if (typeof window !== "undefined") {
        localStorage.setItem("user", JSON.stringify(currentUser));
      }
    } else if (error) {
      // Si hay error, limpiar estado
      setUserState(null);
      setIsAuthenticated(false);
      if (typeof window !== "undefined") {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
      }
    }
  }, [currentUser, error]);

  const setUser = (newUser: CurrentUser | null) => {
    if (newUser) {
      // Verificar que el token existe antes de establecer el usuario
      const token = typeof window !== "undefined" && !!localStorage.getItem("authToken");
      if (token) {
        setHasToken(true);
        setUserState(newUser);
        setIsAuthenticated(true);
        // Asegurarse de que el usuario esté en localStorage
        if (typeof window !== "undefined") {
          localStorage.setItem("user", JSON.stringify(newUser));
        }
      } else {
        console.warn("No se encontró token al establecer usuario");
        setUserState(null);
        setIsAuthenticated(false);
        setHasToken(false);
      }
    } else {
      setUserState(null);
      setIsAuthenticated(false);
      setHasToken(false);
    }
  };

  const logout = () => {
    setUserState(null);
    setIsAuthenticated(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isLoading && hasToken,
        isAuthenticated,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
};

