"use client";

import {
  Priority,
  Project,
  Task,
  useGetProjectsQuery,
  useGetTasksQuery,
} from "@/state/api";
import React from "react";
import { useAppSelector } from "../redux";
import { useLanguage } from "@/contexts/LanguageContext";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import Header from "@/components/Header";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dataGridClassNames, dataGridSxStyles } from "@/lib/utils";

// Función para obtener las columnas traducidas
const getTaskColumns = (t: (key: string) => string): GridColDef[] => [
  { field: "title", headerName: t("task.title"), width: 200 },
  { field: "status", headerName: t("task.status"), width: 150 },
  { field: "priority", headerName: t("task.priority"), width: 150 },
  { field: "dueDate", headerName: t("task.dueDate"), width: 150 },
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

const HomePage = () => {
  const {
    data: tasks,
    isLoading: tasksLoading,
    isError: tasksError,
  } = useGetTasksQuery({ projectId: parseInt("1") });
  const { data: projects, isLoading: isProjectsLoading } =
    useGetProjectsQuery();

  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const { t, language } = useLanguage();

  if (tasksLoading || isProjectsLoading) {
    return (
      <div className="container flex h-full w-full items-center justify-center bg-gray-100 bg-transparent p-8">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
          <p className="text-lg dark:text-white">Cargando datos...</p>
        </div>
      </div>
    );
  }
  
  // Si hay error o no hay datos, mostrar mensaje pero permitir renderizar
  if (tasksError) {
    console.error("Error loading tasks:", tasksError);
  }

  // Usar arrays vacíos si no hay datos
  const tasksData = tasks || [];
  const projectsData = projects || [];

  const priorityCount = tasksData.reduce(
    (acc: Record<string, number>, task: Task) => {
      const { priority } = task;
      if (priority) {
        acc[priority as Priority] = (acc[priority as Priority] || 0) + 1;
      }
      return acc;
    },
    {},
  );

  const taskDistribution = Object.keys(priorityCount).map((key) => ({
    name: key,
    count: priorityCount[key],
  }));

  const projectStatusCount = projectsData.reduce(
    (acc: Record<string, number>, project: Project) => {
      const status = project.endDate ? "Completed" : "Active";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    {},
  );

  const projectStatus = Object.keys(projectStatusCount).map((key) => ({
    name: key,
    count: projectStatusCount[key],
  }));

  const chartColors = isDarkMode
    ? {
        bar: "#8884d8",
        barGrid: "#303030",
        pieFill: "#4A90E2",
        text: "#FFFFFF",
      }
    : {
        bar: "#8884d8",
        barGrid: "#E0E0E0",
        pieFill: "#82ca9d",
        text: "#000000",
      };

  // Calcular estadísticas adicionales
  const totalTasks = tasksData.length;
  const completedTasks = tasksData.filter(
    (task) => task.status === "Completed"
  ).length;
  const inProgressTasks = tasksData.filter(
    (task) => task.status === "Work In Progress"
  ).length;
  const totalProjects = projectsData.length;
  const activeProjects = projectsData.filter((p) => !p.endDate).length;

  const taskStatusCount = tasksData.reduce(
    (acc: Record<string, number>, task: Task) => {
      const status = task.status || "Sin estado";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    {}
  );

  const taskStatusData = Object.keys(taskStatusCount).map((key) => ({
    name: key,
    count: taskStatusCount[key],
  }));

  const taskColumns = getTaskColumns(t);

  // Traducir estados en los datos
  const translatedTaskStatusData = taskStatusData.map((item) => {
    const statusMap: Record<string, string> = {
      "To Do": t("status.toDo"),
      "Work In Progress": t("status.workInProgress"),
      "Under Review": t("status.underReview"),
      "Completed": t("status.completed"),
      "Sin estado": language === "es" ? "Sin estado" : "No status",
    };
    return {
      ...item,
      name: statusMap[item.name] || item.name,
    };
  });

  // Traducir prioridades en los datos
  const translatedTaskDistribution = taskDistribution.map((item) => {
    const priorityMap: Record<string, string> = {
      "Urgent": t("priority.urgent"),
      "High": t("priority.high"),
      "Medium": t("priority.medium"),
      "Low": t("priority.low"),
      "Backlog": t("priority.backlog"),
    };
    return {
      ...item,
      name: priorityMap[item.name] || item.name,
    };
  });

  return (
    <div className="container h-full w-[100%] bg-gray-100 bg-transparent p-4 md:p-8">
      <Header name={t("dashboard.title")} />
      
      {/* Tarjetas de estadísticas */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t("dashboard.totalTasks")}
          </h4>
          <p className="mt-2 text-3xl font-bold dark:text-white">{totalTasks}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t("dashboard.completedTasks")}
          </h4>
          <p className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">
            {completedTasks}
          </p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t("dashboard.inProgress")}
          </h4>
          <p className="mt-2 text-3xl font-bold text-blue-600 dark:text-blue-400">
            {inProgressTasks}
          </p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {t("dashboard.activeProjects")}
          </h4>
          <p className="mt-2 text-3xl font-bold dark:text-white">
            {activeProjects}/{totalProjects}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h3 className="mb-4 text-lg font-semibold dark:text-white">
            {t("dashboard.taskPriorityDistribution")}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={translatedTaskDistribution}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={chartColors.barGrid}
              />
              <XAxis dataKey="name" stroke={chartColors.text} />
              <YAxis stroke={chartColors.text} />
              <Tooltip
                contentStyle={{
                  width: "min-content",
                  height: "min-content",
                }}
              />
              <Legend />
              <Bar dataKey="count" fill={chartColors.bar} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h3 className="mb-4 text-lg font-semibold dark:text-white">
            {t("dashboard.projectStatus")}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie dataKey="count" data={projectStatus} fill="#82ca9d" label>
                {projectStatus.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary">
          <h3 className="mb-4 text-lg font-semibold dark:text-white">
            {t("dashboard.taskStatusDistribution")}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={translatedTaskStatusData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={chartColors.barGrid}
              />
              <XAxis dataKey="name" stroke={chartColors.text} />
              <YAxis stroke={chartColors.text} />
              <Tooltip
                contentStyle={{
                  width: "min-content",
                  height: "min-content",
                }}
              />
              <Legend />
              <Bar dataKey="count" fill={chartColors.bar} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-lg bg-white p-4 shadow dark:bg-dark-secondary md:col-span-2">
          <h3 className="mb-4 text-lg font-semibold dark:text-white">
            {t("dashboard.yourTasks")}
          </h3>
          {tasksData.length > 0 ? (
            <div style={{ height: 400, width: "100%" }}>
              <DataGrid
                rows={tasksData}
                columns={taskColumns}
                checkboxSelection
                loading={tasksLoading}
                getRowClassName={() => "data-grid-row"}
                getCellClassName={() => "data-grid-cell"}
                className={dataGridClassNames}
                sx={dataGridSxStyles(isDarkMode)}
              />
            </div>
          ) : (
            <div className="flex h-96 items-center justify-center text-gray-500 dark:text-neutral-400">
              <div className="text-center">
                <p className="mb-2 text-lg">{t("task.noTasks")}</p>
                <p className="text-sm">
                  {tasksError
                    ? t("task.errorLoading")
                    : t("task.createFirst")}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
