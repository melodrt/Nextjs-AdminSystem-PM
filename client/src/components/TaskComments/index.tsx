"use client";

import {
  Comment,
  useCreateCommentMutation,
  useDeleteCommentMutation,
  useGetCommentsQuery,
  useUpdateCommentMutation,
} from "@/state/api";
import { format } from "date-fns";
import { MessageSquare, Trash2, Edit2, Send, X } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

type Props = {
  taskId: number;
  currentUserId?: number;
};

const TaskComments = ({ taskId, currentUserId }: Props) => {
  const { data: comments, isLoading } = useGetCommentsQuery({ taskId });
  const [createComment, { isLoading: isCreating }] =
    useCreateCommentMutation();
  const [updateComment, { isLoading: isUpdating }] =
    useUpdateCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();

  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  const handleCreateComment = async () => {
    if (!newComment.trim() || !currentUserId) return;

    try {
      await createComment({
        text: newComment,
        taskId,
        userId: currentUserId,
      }).unwrap();
      setNewComment("");
    } catch (error) {
      console.error("Error creating comment:", error);
    }
  };

  const handleUpdateComment = async (commentId: number) => {
    if (!editText.trim()) return;

    try {
      await updateComment({
        id: commentId,
        data: { text: editText },
      }).unwrap();
      setEditingId(null);
      setEditText("");
    } catch (error) {
      console.error("Error updating comment:", error);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este comentario?"))
      return;

    try {
      await deleteComment(commentId).unwrap();
    } catch (error) {
      console.error("Error deleting comment:", error);
    }
  };

  const startEditing = (comment: Comment) => {
    setEditingId(comment.id);
    setEditText(comment.text);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditText("");
  };

  if (isLoading) {
    return (
      <div className="mt-4 text-center text-gray-500 dark:text-neutral-400">
        Cargando comentarios...
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="mb-4 flex items-center gap-2">
        <MessageSquare size={20} className="text-gray-600 dark:text-neutral-400" />
        <h3 className="text-lg font-semibold dark:text-white">
          Comentarios ({comments?.length || 0})
        </h3>
      </div>

      {/* Lista de comentarios */}
      <div className="mb-4 space-y-3 max-h-96 overflow-y-auto">
        {comments && comments.length > 0 ? (
          comments.map((comment) => (
            <div
              key={comment.id}
              className="rounded-lg bg-gray-50 p-3 dark:bg-dark-tertiary"
            >
              {editingId === comment.id ? (
                <div className="space-y-2">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full rounded border border-gray-300 p-2 dark:border-dark-secondary dark:bg-dark-secondary dark:text-white"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateComment(comment.id)}
                      disabled={isUpdating || !editText.trim()}
                      className="flex items-center gap-1 rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                    >
                      <Send size={14} />
                      Guardar
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="flex items-center gap-1 rounded bg-gray-500 px-3 py-1 text-sm text-white hover:bg-gray-600"
                    >
                      <X size={14} />
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2 flex-1">
                      {comment.user?.profilePictureUrl && (
                        <Image
                          src={`https://pm-s3-images.s3.us-east-2.amazonaws.com/${comment.user.profilePictureUrl}`}
                          alt={comment.user.username}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold dark:text-white">
                            {comment.user?.username || "Usuario"}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-neutral-400">
                            {format(new Date(), "PPp")}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-gray-700 dark:text-neutral-300">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                    {currentUserId === comment.userId && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEditing(comment)}
                          className="rounded p-1 text-gray-500 hover:bg-gray-200 dark:hover:bg-dark-secondary"
                          title="Editar comentario"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                          title="Eliminar comentario"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <p className="text-center text-sm text-gray-500 dark:text-neutral-400">
            No hay comentarios aún. Sé el primero en comentar.
          </p>
        )}
      </div>

      {/* Formulario para nuevo comentario */}
      {currentUserId && (
        <div className="space-y-2">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Escribe un comentario..."
            className="w-full rounded border border-gray-300 p-3 dark:border-dark-secondary dark:bg-dark-tertiary dark:text-white dark:placeholder:text-neutral-500"
            rows={3}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) {
                handleCreateComment();
              }
            }}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 dark:text-neutral-400">
              Presiona Ctrl+Enter para enviar
            </span>
            <button
              onClick={handleCreateComment}
              disabled={isCreating || !newComment.trim()}
              className="flex items-center gap-2 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={16} />
              {isCreating ? "Enviando..." : "Comentar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskComments;

