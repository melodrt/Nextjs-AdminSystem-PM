"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "es" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Traducciones
const translations: Record<Language, Record<string, string>> = {
  es: {
    // Navegación
    home: "Inicio",
    timeline: "Cronograma",
    search: "Buscar",
    settings: "Configuración",
    users: "Usuarios",
    teams: "Equipos",
    projects: "Proyectos",
    priority: "Prioridad",
    
    // Estados
    "status.toDo": "Por Hacer",
    "status.workInProgress": "En Progreso",
    "status.underReview": "En Revisión",
    "status.completed": "Completada",
    
    // Prioridades
    "priority.urgent": "Urgente",
    "priority.high": "Alta",
    "priority.medium": "Media",
    "priority.low": "Baja",
    "priority.backlog": "Pendiente",
    
    // Dashboard
    "dashboard.title": "Panel de Gestión de Proyectos",
    "dashboard.taskPriorityDistribution": "Distribución por Prioridad",
    "dashboard.projectStatus": "Estado de Proyectos",
    "dashboard.taskStatusDistribution": "Distribución por Estado",
    "dashboard.yourTasks": "Tus Tareas",
    "dashboard.totalTasks": "Total Tareas",
    "dashboard.completedTasks": "Tareas Completadas",
    "dashboard.inProgress": "En Progreso",
    "dashboard.activeProjects": "Proyectos Activos",
    
    // Tareas
    "task.title": "Título",
    "task.status": "Estado",
    "task.priority": "Prioridad",
    "task.dueDate": "Fecha de Vencimiento",
    "task.createNew": "Crear Nueva Tarea",
    "task.add": "Agregar Tarea",
    "task.description": "Descripción",
    "task.tags": "Etiquetas (separadas por comas)",
    "task.startDate": "Fecha de Inicio",
    "task.endDate": "Fecha de Vencimiento",
    "task.authorUserId": "ID del Usuario Autor",
    "task.assignedUserId": "ID del Usuario Asignado",
    "task.projectId": "ID del Proyecto",
    "task.create": "Crear Tarea",
    "task.creating": "Creando...",
    "task.selectStatus": "Seleccionar Estado",
    "task.selectPriority": "Seleccionar Prioridad",
    "task.noTasks": "No hay tareas disponibles",
    "task.createFirst": "Crea tu primera tarea para comenzar.",
    "task.errorLoading": "Error al cargar las tareas. Verifica que el servidor esté corriendo.",
    "task.search": "Buscar tareas...",
    "task.all": "Todos",
    "task.allPriorities": "Todas",
    "task.showing": "Mostrando",
    "task.of": "de",
    "task.tasks": "tareas",
    "task.noResults": "No se encontraron tareas con los filtros aplicados",
    "task.adjustFilters": "Intenta ajustar los filtros de búsqueda.",
    
    // Proyectos
    "project.createNew": "Crear Nuevo Proyecto",
    "project.name": "Nombre del Proyecto",
    "project.description": "Descripción",
    "project.create": "Crear Proyecto",
    "project.creating": "Creando...",
    "project.newProject": "Nuevo Proyecto",
    "project.designDevelopment": "Desarrollo de Diseño de Producto",
    
    // Vistas
    "view.board": "Tablero",
    "view.list": "Lista",
    "view.timeline": "Cronograma",
    "view.table": "Tabla",
    
    // Equipos
    "team.createNew": "Crear Nuevo Equipo",
    "team.edit": "Editar Equipo",
    "team.name": "Nombre del Equipo",
    "team.productOwner": "Product Owner",
    "team.projectManager": "Project Manager",
    "team.selectProductOwner": "Seleccionar Product Owner",
    "team.selectProjectManager": "Seleccionar Project Manager",
    "team.create": "Crear Equipo",
    "team.save": "Guardar Cambios",
    "team.creating": "Creando...",
    "team.saving": "Guardando...",
    "team.delete": "Eliminar",
    "team.editAction": "Editar",
    "team.deleteConfirm": "Eliminar Equipo",
    "team.deleteMessage": "¿Estás seguro de que deseas eliminar el equipo",
    "team.deleteWarning": "Esta acción no se puede deshacer.",
    "team.deleteSuccess": "Equipo eliminado exitosamente",
    "team.createSuccess": "Equipo creado exitosamente",
    "team.updateSuccess": "Equipo actualizado exitosamente",
    "team.nameRequired": "El nombre del equipo es requerido",
    "team.nameMinLength": "El nombre debe tener al menos 3 caracteres",
    "team.nameMaxLength": "El nombre no puede tener más de 100 caracteres",
    "team.saveError": "Error al guardar el equipo",
    
    // General
    "general.cancel": "Cancelar",
    "general.confirm": "Confirmar",
    "general.loading": "Cargando...",
    "general.error": "Error",
    "general.success": "Éxito",
    "general.private": "Privado",
    "general.signOut": "Cerrar Sesión",
    "general.searchTask": "Buscar Tarea",
    "general.search": "Buscar...",
  },
  en: {
    // Navigation
    home: "Home",
    timeline: "Timeline",
    search: "Search",
    settings: "Settings",
    users: "Users",
    teams: "Teams",
    projects: "Projects",
    priority: "Priority",
    
    // Status
    "status.toDo": "To Do",
    "status.workInProgress": "Work In Progress",
    "status.underReview": "Under Review",
    "status.completed": "Completed",
    
    // Priorities
    "priority.urgent": "Urgent",
    "priority.high": "High",
    "priority.medium": "Medium",
    "priority.low": "Low",
    "priority.backlog": "Backlog",
    
    // Dashboard
    "dashboard.title": "Project Management Dashboard",
    "dashboard.taskPriorityDistribution": "Task Priority Distribution",
    "dashboard.projectStatus": "Project Status",
    "dashboard.taskStatusDistribution": "Status Distribution",
    "dashboard.yourTasks": "Your Tasks",
    "dashboard.totalTasks": "Total Tasks",
    "dashboard.completedTasks": "Completed Tasks",
    "dashboard.inProgress": "In Progress",
    "dashboard.activeProjects": "Active Projects",
    
    // Tasks
    "task.title": "Title",
    "task.status": "Status",
    "task.priority": "Priority",
    "task.dueDate": "Due Date",
    "task.createNew": "Create New Task",
    "task.add": "Add Task",
    "task.description": "Description",
    "task.tags": "Tags (comma separated)",
    "task.startDate": "Start Date",
    "task.endDate": "End Date",
    "task.authorUserId": "Author User ID",
    "task.assignedUserId": "Assigned User ID",
    "task.projectId": "Project ID",
    "task.create": "Create Task",
    "task.creating": "Creating...",
    "task.selectStatus": "Select Status",
    "task.selectPriority": "Select Priority",
    "task.noTasks": "No tasks available",
    "task.createFirst": "Create your first task to get started.",
    "task.errorLoading": "Error loading tasks. Make sure the server is running.",
    "task.search": "Search tasks...",
    "task.all": "All",
    "task.allPriorities": "All",
    "task.showing": "Showing",
    "task.of": "of",
    "task.tasks": "tasks",
    "task.noResults": "No tasks found with the applied filters",
    "task.adjustFilters": "Try adjusting the search filters.",
    
    // Projects
    "project.createNew": "Create New Project",
    "project.name": "Project Name",
    "project.description": "Description",
    "project.create": "Create Project",
    "project.creating": "Creating...",
    "project.newProject": "New Project",
    "project.designDevelopment": "Product Design Development",
    
    // Views
    "view.board": "Board",
    "view.list": "List",
    "view.timeline": "Timeline",
    "view.table": "Table",
    
    // Teams
    "team.createNew": "Create New Team",
    "team.edit": "Edit Team",
    "team.name": "Team Name",
    "team.productOwner": "Product Owner",
    "team.projectManager": "Project Manager",
    "team.selectProductOwner": "Select Product Owner",
    "team.selectProjectManager": "Select Project Manager",
    "team.create": "Create Team",
    "team.save": "Save Changes",
    "team.creating": "Creating...",
    "team.saving": "Saving...",
    "team.delete": "Delete",
    "team.editAction": "Edit",
    "team.deleteConfirm": "Delete Team",
    "team.deleteMessage": "Are you sure you want to delete the team",
    "team.deleteWarning": "This action cannot be undone.",
    "team.deleteSuccess": "Team deleted successfully",
    "team.createSuccess": "Team created successfully",
    "team.updateSuccess": "Team updated successfully",
    "team.nameRequired": "Team name is required",
    "team.nameMinLength": "Name must be at least 3 characters",
    "team.nameMaxLength": "Name cannot exceed 100 characters",
    "team.saveError": "Error saving team",
    
    // General
    "general.cancel": "Cancel",
    "general.confirm": "Confirm",
    "general.loading": "Loading...",
    "general.error": "Error",
    "general.success": "Success",
    "general.private": "Private",
    "general.signOut": "Sign Out",
    "general.searchTask": "Search Task",
    "general.search": "Search...",
  },
};

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("language") as Language;
      return saved === "es" || saved === "en" ? saved : "es";
    }
    return "es";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("language", language);
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

