import { Middleware } from "@reduxjs/toolkit";
import { isRejectedWithValue } from "@reduxjs/toolkit";
import { showToast } from "@/lib/toast";

// Middleware para mostrar toasts automáticamente en errores de RTK Query
export const rtkQueryToast: Middleware = () => (next) => (action) => {
  if (isRejectedWithValue(action)) {
    const error = action.payload;
    const actionType = action.type;
    
    // No mostrar toast para errores de autenticación (login/register)
    // Estos se manejan específicamente en el componente de login
    if (
      actionType.includes("authApi") &&
      (actionType.includes("login") || actionType.includes("register"))
    ) {
      return next(action);
    }
    
    // No mostrar toast para errores 401 (no autenticado) - se manejan en el contexto
    if (error?.status === 401 || error?.originalStatus === 401) {
      return next(action);
    }
    
    // Extraer mensaje de error
    let errorMessage = "Ha ocurrido un error";
    
    if (error?.data?.message) {
      errorMessage = error.data.message;
    } else if (error?.data?.error) {
      errorMessage = error.data.error;
    } else if (typeof error?.data === "string") {
      errorMessage = error.data;
    } else if (error?.message) {
      errorMessage = error.message;
    }
    
    // Mostrar toast de error solo si no es un error de autenticación
    showToast.error(errorMessage);
  }
  
  return next(action);
};

