import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
// Cognito removido - ahora usamos JWT

export interface Project {
  id: number;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

export enum Priority {
  Urgent = "Urgent",
  High = "High",
  Medium = "Medium",
  Low = "Low",
  Backlog = "Backlog",
}

export enum Status {
  ToDo = "To Do",
  WorkInProgress = "Work In Progress",
  UnderReview = "Under Review",
  Completed = "Completed",
}

export interface User {
  userId?: number;
  username: string;
  email: string;
  profilePictureUrl?: string;
  cognitoId?: string;
  teamId?: number;
}

export interface Attachment {
  id: number;
  fileURL: string;
  fileName: string;
  taskId: number;
  uploadedById: number;
  uploadedBy?: User;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status?: Status;
  priority?: Priority;
  tags?: string;
  startDate?: string;
  dueDate?: string;
  points?: number;
  projectId: number;
  authorUserId?: number;
  assignedUserId?: number;

  author?: User;
  assignee?: User;
  comments?: Comment[];
  attachments?: Attachment[];
}

export interface SearchResults {
  tasks?: Task[];
  projects?: Project[];
  users?: User[];
}

export interface Team {
  id: number;
  teamName: string;
  productOwnerUserId?: number;
  projectManagerUserId?: number;
  productOwnerUsername?: string;
  projectManagerUsername?: string;
}

export interface Comment {
  id: number;
  text: string;
  taskId: number;
  userId: number;
  user?: User;
  task?: Task;
}

export const api = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
    prepareHeaders: (headers) => {
      // Usar token JWT del localStorage
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("authToken");
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
      }
      return headers;
    },
  }),
  reducerPath: "api",
  tagTypes: ["Projects", "Tasks", "Users", "Teams", "Comments", "Attachments"],
  endpoints: (build) => ({
    // getAuthUser removido - ahora usamos JWT desde authApi (useGetCurrentUserQuery)
    getProjects: build.query<Project[], void>({
      query: () => "projects",
      providesTags: ["Projects"],
    }),
    getProjectById: build.query<Project, number>({
      query: (id) => `projects/${id}`,
      providesTags: (result, error, id) => [{ type: "Projects", id }],
    }),
    createProject: build.mutation<Project, Partial<Project>>({
      query: (project) => ({
        url: "projects",
        method: "POST",
        body: project,
      }),
      invalidatesTags: ["Projects"],
    }),
    updateProject: build.mutation<Project, { id: number; data: Partial<Project> }>({
      query: ({ id, data }) => ({
        url: `projects/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Projects", id },
        "Projects",
      ],
    }),
    deleteProject: build.mutation<void, number>({
      query: (id) => ({
        url: `projects/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Projects"],
    }),
    getTasks: build.query<Task[], { projectId: number }>({
      query: ({ projectId }) => `tasks?projectId=${projectId}`,
      providesTags: (result) =>
        result
          ? result.map(({ id }) => ({ type: "Tasks" as const, id }))
          : [{ type: "Tasks" as const }],
    }),
    getTaskById: build.query<Task, number>({
      query: (id) => `tasks/${id}`,
      providesTags: (result, error, id) => [{ type: "Tasks", id }],
    }),
    getTasksByUser: build.query<Task[], number>({
      query: (userId) => `tasks/user/${userId}`,
      providesTags: (result, error, userId) =>
        result
          ? result.map(({ id }) => ({ type: "Tasks", id }))
          : [{ type: "Tasks", id: userId }],
    }),
    createTask: build.mutation<Task, Partial<Task>>({
      query: (task) => ({
        url: "tasks",
        method: "POST",
        body: task,
      }),
      invalidatesTags: ["Tasks"],
    }),
    updateTask: build.mutation<Task, { id: number; data: Partial<Task> }>({
      query: ({ id, data }) => ({
        url: `tasks/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Tasks", id },
        "Tasks",
      ],
    }),
    updateTaskStatus: build.mutation<Task, { taskId: number; status: string }>({
      query: ({ taskId, status }) => ({
        url: `tasks/${taskId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, error, { taskId }) => [
        { type: "Tasks", id: taskId },
      ],
    }),
    deleteTask: build.mutation<void, number>({
      query: (id) => ({
        url: `tasks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Tasks"],
    }),
    getUsers: build.query<User[], void>({
      query: () => "users",
      providesTags: ["Users"],
    }),
    getTeams: build.query<Team[], void>({
      query: () => "teams",
      providesTags: ["Teams"],
    }),
    getTeamById: build.query<Team, number>({
      query: (id) => `teams/${id}`,
      providesTags: (result, error, id) => [{ type: "Teams", id }],
    }),
    createTeam: build.mutation<Team, Partial<Team>>({
      query: (team) => ({
        url: "teams",
        method: "POST",
        body: team,
      }),
      invalidatesTags: ["Teams"],
    }),
    updateTeam: build.mutation<Team, { id: number; data: Partial<Team> }>({
      query: ({ id, data }) => ({
        url: `teams/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Teams", id },
        "Teams",
      ],
    }),
    deleteTeam: build.mutation<void, number>({
      query: (id) => ({
        url: `teams/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Teams"],
    }),
    getComments: build.query<Comment[], { taskId?: number }>({
      query: ({ taskId }) =>
        taskId ? `comments?taskId=${taskId}` : "comments",
      providesTags: (result) =>
        result
          ? result.map(({ id }) => ({ type: "Comments" as const, id }))
          : [{ type: "Comments" as const }],
    }),
    getCommentById: build.query<Comment, number>({
      query: (id) => `comments/${id}`,
      providesTags: (result, error, id) => [{ type: "Comments", id }],
    }),
    createComment: build.mutation<Comment, Partial<Comment>>({
      query: (comment) => ({
        url: "comments",
        method: "POST",
        body: comment,
      }),
      invalidatesTags: ["Comments", "Tasks"],
    }),
    updateComment: build.mutation<Comment, { id: number; data: Partial<Comment> }>({
      query: ({ id, data }) => ({
        url: `comments/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Comments", id },
        "Comments",
      ],
    }),
    deleteComment: build.mutation<void, number>({
      query: (id) => ({
        url: `comments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Comments", "Tasks"],
    }),
    getAttachments: build.query<Attachment[], { taskId?: number }>({
      query: ({ taskId }) =>
        taskId ? `attachments?taskId=${taskId}` : "attachments",
      providesTags: (result) =>
        result
          ? result.map(({ id }) => ({ type: "Attachments" as const, id }))
          : [{ type: "Attachments" as const }],
    }),
    getAttachmentById: build.query<Attachment, number>({
      query: (id) => `attachments/${id}`,
      providesTags: (result, error, id) => [{ type: "Attachments", id }],
    }),
    createAttachment: build.mutation<Attachment, Partial<Attachment>>({
      query: (attachment) => ({
        url: "attachments",
        method: "POST",
        body: attachment,
      }),
      invalidatesTags: ["Attachments", "Tasks"],
    }),
    updateAttachment: build.mutation<
      Attachment,
      { id: number; data: Partial<Attachment> }
    >({
      query: ({ id, data }) => ({
        url: `attachments/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Attachments", id },
        "Attachments",
      ],
    }),
    deleteAttachment: build.mutation<void, number>({
      query: (id) => ({
        url: `attachments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Attachments", "Tasks"],
    }),
    search: build.query<SearchResults, string>({
      query: (query) => `search?query=${query}`,
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
  useGetTasksByUserQuery,
  useGetUsersQuery,
  useGetTeamsQuery,
  useGetTeamByIdQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useGetCommentsQuery,
  useGetCommentByIdQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
  useGetAttachmentsQuery,
  useGetAttachmentByIdQuery,
  useCreateAttachmentMutation,
  useUpdateAttachmentMutation,
  useDeleteAttachmentMutation,
  useSearchQuery,
} = api;
