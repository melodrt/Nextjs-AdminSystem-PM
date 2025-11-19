"use client";

import Modal from "@/components/Modal";
import TaskAttachments from "@/components/TaskAttachments";
import TaskComments from "@/components/TaskComments";
import {
  Task,
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
  Priority,
  Status,
} from "@/state/api";
import { format } from "date-fns";
import { X, Edit2, Save, Calendar, User, Tag } from "lucide-react";
import Image from "next/image";
import React, { useState, useEffect } from "react";

type Props = {
  taskId: number;
  isOpen: boolean;
  onClose: () => void;
  currentUserId?: number;
};

const TaskDetailModal = ({ taskId, isOpen, onClose, currentUserId }: Props) => {
  const { data: task, isLoading } = useGetTaskByIdQuery(taskId, {
    skip: !isOpen,
  });
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<Task>>({});

  useEffect(() => {
    if (task) {
      setEditData({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        tags: task.tags,
        dueDate: task.dueDate,
      });
    }
  }, [task]);

  const handleSave = async () => {
    if (!task) return;

    try {
      await updateTask({
        id: task.id,
        data: editData,
      }).unwrap();
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleCancel = () => {
    if (task) {
      setEditData({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        tags: task.tags,
        dueDate: task.dueDate,
      });
    }
    setIsEditing(false);
  };

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} name="Detalle de Tarea">
        <div className="flex items-center justify-center p-8">
          <div className="text-gray-500 dark:text-neutral-400">
            Cargando tarea...
          </div>
        </div>
      </Modal>
    );
  }

  if (!task) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} name="Detalle de Tarea">
        <div className="flex items-center justify-center p-8">
          <div className="text-red-500">Error al cargar la tarea</div>
        </div>
      </Modal>
    );
  }

  const priorityColors = {
    Urgent: "bg-red-200 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    High: "bg-yellow-200 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    Medium:
      "bg-green-200 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Low: "bg-blue-200 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    Backlog:
      "bg-gray-200 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} name="Detalle de Tarea">
      <div className="max-h-[80vh] space-y-6 overflow-y-auto">
        {/* Header con botones de acción */}
        <div className="flex items-start justify-between border-b border-gray-200 pb-4 dark:border-dark-secondary">
          <div className="flex-1">
            {isEditing ? (
              <input
                type="text"
                value={editData.title || ""}
                onChange={(e) =>
                  setEditData({ ...editData, title: e.target.value })
                }
                className="w-full rounded border border-gray-300 p-2 text-xl font-bold dark:border-dark-secondary dark:bg-dark-tertiary dark:text-white"
              />
            ) : (
              <h2 className="text-2xl font-bold dark:text-white">
                {task.title}
              </h2>
            )}
          </div>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  disabled={isUpdating}
                  className="flex items-center gap-1 rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600 disabled:opacity-50"
                >
                  <Save size={16} />
                  Guardar
                </button>
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-1 rounded bg-gray-500 px-3 py-1 text-white hover:bg-gray-600"
                >
                  <X size={16} />
                  Cancelar
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1 rounded bg-gray-500 px-3 py-1 text-white hover:bg-gray-600"
              >
                <Edit2 size={16} />
                Editar
              </button>
            )}
          </div>
        </div>

        {/* Información de la tarea */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Prioridad y Estado */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-neutral-300">
              Prioridad
            </label>
            {isEditing ? (
              <select
                value={editData.priority || ""}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    priority: e.target.value as Priority,
                  })
                }
                className="w-full rounded border border-gray-300 p-2 dark:border-dark-secondary dark:bg-dark-tertiary dark:text-white"
              >
                {Object.values(Priority).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            ) : (
              <div
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  priorityColors[task.priority as Priority] ||
                  priorityColors.Backlog
                }`}
              >
                {task.priority || "Sin prioridad"}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-neutral-300">
              Estado
            </label>
            {isEditing ? (
              <select
                value={editData.status || ""}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    status: e.target.value as Status,
                  })
                }
                className="w-full rounded border border-gray-300 p-2 dark:border-dark-secondary dark:bg-dark-tertiary dark:text-white"
              >
                {Object.values(Status).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <div className="rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold dark:bg-dark-secondary dark:text-white">
                {task.status || "Sin estado"}
              </div>
            )}
          </div>

          {/* Fechas */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-neutral-300">
              <Calendar size={16} />
              Fecha de inicio
            </label>
            <p className="text-sm text-gray-600 dark:text-neutral-400">
              {task.startDate
                ? format(new Date(task.startDate), "PP")
                : "No establecida"}
            </p>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-neutral-300">
              <Calendar size={16} />
              Fecha de vencimiento
            </label>
            {isEditing ? (
              <input
                type="date"
                value={
                  editData.dueDate
                    ? format(new Date(editData.dueDate), "yyyy-MM-dd")
                    : ""
                }
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    dueDate: e.target.value,
                  })
                }
                className="w-full rounded border border-gray-300 p-2 dark:border-dark-secondary dark:bg-dark-tertiary dark:text-white"
              />
            ) : (
              <p className="text-sm text-gray-600 dark:text-neutral-400">
                {task.dueDate
                  ? format(new Date(task.dueDate), "PP")
                  : "No establecida"}
              </p>
            )}
          </div>

          {/* Usuarios */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-neutral-300">
              <User size={16} />
              Autor
            </label>
            <div className="flex items-center gap-2">
              {task.author?.profilePictureUrl && (
                <Image
                  src={`https://pm-s3-images.s3.us-east-2.amazonaws.com/${task.author.profilePictureUrl}`}
                  alt={task.author.username}
                  width={24}
                  height={24}
                  className="rounded-full"
                />
              )}
              <span className="text-sm text-gray-600 dark:text-neutral-400">
                {task.author?.username || "Desconocido"}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-neutral-300">
              <User size={16} />
              Asignado a
            </label>
            <div className="flex items-center gap-2">
              {task.assignee?.profilePictureUrl ? (
                <>
                  <Image
                    src={`https://pm-s3-images.s3.us-east-2.amazonaws.com/${task.assignee.profilePictureUrl}`}
                    alt={task.assignee.username}
                    width={24}
                    height={24}
                    className="rounded-full"
                  />
                  <span className="text-sm text-gray-600 dark:text-neutral-400">
                    {task.assignee.username}
                  </span>
                </>
              ) : (
                <span className="text-sm text-gray-500 dark:text-neutral-500">
                  Sin asignar
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Descripción */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-neutral-300">
            Descripción
          </label>
          {isEditing ? (
            <textarea
              value={editData.description || ""}
              onChange={(e) =>
                setEditData({ ...editData, description: e.target.value })
              }
              className="w-full rounded border border-gray-300 p-2 dark:border-dark-secondary dark:bg-dark-tertiary dark:text-white"
              rows={4}
            />
          ) : (
            <p className="text-sm text-gray-600 dark:text-neutral-400">
              {task.description || "Sin descripción"}
            </p>
          )}
        </div>

        {/* Tags */}
        {task.tags && (
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-neutral-300">
              <Tag size={16} />
              Etiquetas
            </label>
            <div className="flex flex-wrap gap-2">
              {task.tags.split(",").map((tag, index) => (
                <span
                  key={index}
                  className="rounded-full bg-blue-100 px-2 py-1 text-xs dark:bg-blue-900/30 dark:text-blue-400"
                >
                  {tag.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Adjuntos */}
        <TaskAttachments taskId={task.id} currentUserId={currentUserId} />

        {/* Comentarios */}
        <TaskComments taskId={task.id} currentUserId={currentUserId} />
      </div>
    </Modal>
  );
};

export default TaskDetailModal;

