"use client";

import {
  Attachment,
  useCreateAttachmentMutation,
  useDeleteAttachmentMutation,
  useGetAttachmentsQuery,
  useUpdateAttachmentMutation,
} from "@/state/api";
import { format } from "date-fns";
import {
  Paperclip,
  Trash2,
  Download,
  File,
  Image as ImageIcon,
  FileText,
  X,
} from "lucide-react";
import Image from "next/image";
import React, { useState, useRef } from "react";

type Props = {
  taskId: number;
  currentUserId?: number;
};

const TaskAttachments = ({ taskId, currentUserId }: Props) => {
  const { data: attachments, isLoading } = useGetAttachmentsQuery({ taskId });
  const [createAttachment, { isLoading: isCreating }] =
    useCreateAttachmentMutation();
  const [deleteAttachment] = useDeleteAttachmentMutation();
  const [updateAttachment] = useUpdateAttachmentMutation();

  const [showUploadForm, setShowUploadForm] = useState(false);
  const [fileURL, setFileURL] = useState("");
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateAttachment = async () => {
    if (!fileURL.trim() || !currentUserId) return;

    try {
      await createAttachment({
        fileURL,
        fileName: fileName || fileURL.split("/").pop() || "archivo",
        taskId,
        uploadedById: currentUserId,
      }).unwrap();
      setFileURL("");
      setFileName("");
      setShowUploadForm(false);
    } catch (error) {
      console.error("Error creating attachment:", error);
    }
  };

  const handleDeleteAttachment = async (attachmentId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este adjunto?"))
      return;

    try {
      await deleteAttachment(attachmentId).unwrap();
    } catch (error) {
      console.error("Error deleting attachment:", error);
    }
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension || "")) {
      return <ImageIcon size={20} className="text-blue-500" />;
    }
    if (["pdf"].includes(extension || "")) {
      return <FileText size={20} className="text-red-500" />;
    }
    return <File size={20} className="text-gray-500" />;
  };

  const isImage = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase();
    return ["jpg", "jpeg", "png", "gif", "webp"].includes(extension || "");
  };

  if (isLoading) {
    return (
      <div className="mt-4 text-center text-gray-500 dark:text-neutral-400">
        Cargando adjuntos...
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Paperclip size={20} className="text-gray-600 dark:text-neutral-400" />
          <h3 className="text-lg font-semibold dark:text-white">
            Adjuntos ({attachments?.length || 0})
          </h3>
        </div>
        {currentUserId && (
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600"
          >
            {showUploadForm ? "Cancelar" : "+ Agregar"}
          </button>
        )}
      </div>

      {/* Formulario para nuevo adjunto */}
      {showUploadForm && currentUserId && (
        <div className="mb-4 rounded-lg border border-gray-300 bg-gray-50 p-4 dark:border-dark-secondary dark:bg-dark-tertiary">
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium dark:text-white">
                URL del archivo
              </label>
              <input
                type="text"
                value={fileURL}
                onChange={(e) => setFileURL(e.target.value)}
                placeholder="https://example.com/file.pdf"
                className="w-full rounded border border-gray-300 p-2 dark:border-dark-secondary dark:bg-dark-secondary dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium dark:text-white">
                Nombre del archivo (opcional)
              </label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="documento.pdf"
                className="w-full rounded border border-gray-300 p-2 dark:border-dark-secondary dark:bg-dark-secondary dark:text-white"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCreateAttachment}
                disabled={isCreating || !fileURL.trim()}
                className="flex-1 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:opacity-50"
              >
                {isCreating ? "Subiendo..." : "Subir"}
              </button>
              <button
                onClick={() => {
                  setShowUploadForm(false);
                  setFileURL("");
                  setFileName("");
                }}
                className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-neutral-400">
              Nota: Por ahora, ingresa la URL del archivo. La integración con
              S3 se implementará próximamente.
            </p>
          </div>
        </div>
      )}

      {/* Lista de adjuntos */}
      <div className="space-y-2">
        {attachments && attachments.length > 0 ? (
          attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3 dark:border-dark-secondary dark:bg-dark-tertiary"
            >
              <div className="flex items-center gap-3 flex-1">
                {isImage(attachment.fileName || attachment.fileURL) ? (
                  <div className="relative h-16 w-16 flex-shrink-0">
                    <Image
                      src={`https://pm-s3-images.s3.us-east-2.amazonaws.com/${attachment.fileURL}`}
                      alt={attachment.fileName || "Imagen"}
                      fill
                      className="rounded object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded bg-gray-100 dark:bg-dark-secondary">
                    {getFileIcon(attachment.fileName || attachment.fileURL)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium dark:text-white">
                    {attachment.fileName || attachment.fileURL}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-neutral-400">
                    {attachment.uploadedBy?.username || "Usuario desconocido"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={attachment.fileURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                  title="Descargar"
                >
                  <Download size={18} />
                </a>
                {currentUserId === attachment.uploadedById && (
                  <button
                    onClick={() => handleDeleteAttachment(attachment.id)}
                    className="rounded p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Eliminar"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-sm text-gray-500 dark:text-neutral-400">
            No hay adjuntos aún.
          </p>
        )}
      </div>
    </div>
  );
};

export default TaskAttachments;

