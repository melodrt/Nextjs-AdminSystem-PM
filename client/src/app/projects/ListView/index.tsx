import Header from "@/components/Header";
import TaskCard from "@/components/TaskCard";
import { Task, useGetTasksQuery, Priority, Status } from "@/state/api";
import React, { useState, useMemo } from "react";
import { SkeletonGrid } from "@/components/SkeletonLoader";
import { TextField, Select, MenuItem, FormControl, InputLabel, Box } from "@mui/material";
import { Search } from "@mui/icons-material";

type Props = {
  id: string;
  setIsModalNewTaskOpen: (isOpen: boolean) => void;
};

const ListView = ({ id, setIsModalNewTaskOpen }: Props) => {
  const {
    data: tasks,
    error,
    isLoading,
  } = useGetTasksQuery({ projectId: Number(id) });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  const filteredTasks = useMemo(() => {
    if (!tasks) return [];

    return tasks.filter((task) => {
      const matchesSearch =
        !searchQuery ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter]);

  if (isLoading) {
    return (
      <div className="px-4 pb-8 xl:px-6">
        <div className="pt-5">
          <Header name="List" isSmallText />
        </div>
        <SkeletonGrid items={6} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8">
        <div className="text-center text-red-600 dark:text-red-400">
          <p className="text-lg font-semibold">Error al cargar las tareas</p>
          <p className="text-sm">Por favor, intenta de nuevo más tarde</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-8 xl:px-6">
      <div className="pt-5">
        <Header
          name="List"
          buttonComponent={
            <button
              className="flex items-center rounded bg-blue-primary px-3 py-2 text-white hover:bg-blue-600"
              onClick={() => setIsModalNewTaskOpen(true)}
            >
              Add Task
            </button>
          }
          isSmallText
        />
      </div>

      {/* Filtros y búsqueda */}
      <div className="mb-6 mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <TextField
          fullWidth
          size="small"
          placeholder="Buscar tareas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: <Search className="mr-2 text-gray-400" />,
          }}
          className="dark:bg-dark-secondary"
        />
        <FormControl fullWidth size="small">
          <InputLabel>Estado</InputLabel>
          <Select
            value={statusFilter}
            label="Estado"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="all">Todos</MenuItem>
            <MenuItem value={Status.ToDo}>To Do</MenuItem>
            <MenuItem value={Status.WorkInProgress}>Work In Progress</MenuItem>
            <MenuItem value={Status.UnderReview}>Under Review</MenuItem>
            <MenuItem value={Status.Completed}>Completed</MenuItem>
          </Select>
        </FormControl>
        <FormControl fullWidth size="small">
          <InputLabel>Prioridad</InputLabel>
          <Select
            value={priorityFilter}
            label="Prioridad"
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <MenuItem value="all">Todas</MenuItem>
            <MenuItem value={Priority.Urgent}>Urgent</MenuItem>
            <MenuItem value={Priority.High}>High</MenuItem>
            <MenuItem value={Priority.Medium}>Medium</MenuItem>
            <MenuItem value={Priority.Low}>Low</MenuItem>
            <MenuItem value={Priority.Backlog}>Backlog</MenuItem>
          </Select>
        </FormControl>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="flex h-96 items-center justify-center text-gray-500 dark:text-neutral-400">
          <div className="text-center">
            <p className="mb-2 text-lg">
              {tasks?.length === 0
                ? "No hay tareas disponibles"
                : "No se encontraron tareas con los filtros aplicados"}
            </p>
            <p className="text-sm">
              {tasks?.length === 0
                ? "Crea tu primera tarea para comenzar."
                : "Intenta ajustar los filtros de búsqueda."}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
            Mostrando {filteredTasks.length} de {tasks?.length || 0} tareas
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {filteredTasks.map((task: Task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ListView;
