import { Task } from "@/state/api";
import { format } from "date-fns";
import Image from "next/image";
import React, { useState } from "react";
import TaskDetailModal from "@/components/TaskDetailModal";

type Props = {
  task: Task;
  currentUserId?: number;
};

const TaskCard = ({ task, currentUserId }: Props) => {
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  return (
    <>
      <div
        className="mb-3 cursor-pointer rounded bg-white p-4 shadow transition hover:shadow-lg dark:bg-dark-secondary dark:text-white"
        onClick={() => setIsDetailModalOpen(true)}
      >
      {task.attachments && task.attachments.length > 0 && (
        <div>
          <strong>Attachments:</strong>
          <div className="flex flex-wrap">
            {task.attachments && task.attachments.length > 0 && (
              <Image
                src={`https://pm-s3-images.s3.us-east-2.amazonaws.com/${task.attachments[0].fileURL}`}
                alt={task.attachments[0].fileName}
                width={400}
                height={200}
                className="rounded-md"
              />
            )}
          </div>
        </div>
      )}
      <p>
        <strong>ID:</strong> {task.id}
      </p>
      <p>
        <strong>Title:</strong> {task.title}
      </p>
      <p>
        <strong>Description:</strong>{" "}
        {task.description || "No description provided"}
      </p>
      <p>
        <strong>Status:</strong> {task.status}
      </p>
      <p>
        <strong>Priority:</strong> {task.priority}
      </p>
      <p>
        <strong>Tags:</strong> {task.tags || "No tags"}
      </p>
      <p>
        <strong>Start Date:</strong>{" "}
        {task.startDate ? format(new Date(task.startDate), "P") : "Not set"}
      </p>
      <p>
        <strong>Due Date:</strong>{" "}
        {task.dueDate ? format(new Date(task.dueDate), "P") : "Not set"}
      </p>
      <p>
        <strong>Author:</strong>{" "}
        {task.author ? task.author.username : "Unknown"}
      </p>
      <p>
        <strong>Assignee:</strong>{" "}
        {task.assignee ? task.assignee.username : "Unassigned"}
      </p>
      {task.comments && task.comments.length > 0 && (
        <p className="mt-2 text-sm text-gray-500 dark:text-neutral-400">
          💬 {task.comments.length} comentario
          {task.comments.length !== 1 ? "s" : ""}
        </p>
      )}
      {task.attachments && task.attachments.length > 0 && (
        <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">
          📎 {task.attachments.length} adjunto
          {task.attachments.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
      <TaskDetailModal
        taskId={task.id}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        currentUserId={currentUserId}
      />
    </>
  );
};

export default TaskCard;
