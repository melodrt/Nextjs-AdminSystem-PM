import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email?: string;
  password?: string;
  profilePictureUrl?: string;
  teamId?: number;
}

export interface AuthResponse {
  message: string;
  user: {
    userId: number;
    username: string;
    email?: string | null;
    profilePictureUrl?: string | null;
    teamId?: number | null;
    role: string;
  };
  token: string;
}

export interface CurrentUser {
  userId: number;
  username: string;
  email?: string | null;
  profilePictureUrl?: string | null;
  teamId?: number | null;
  role: string;
  team?: {
    id: number;
    teamName: string;
  };
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const authApi = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      // Obtener token del localStorage
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("authToken");
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
      }
      return headers;
    },
  }),
  reducerPath: "authApi",
  tagTypes: ["Auth"],
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: "auth/login",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Guardar token en localStorage
          if (typeof window !== "undefined" && data.token) {
            localStorage.setItem("authToken", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
          }
        } catch (error) {
          console.error("Error al guardar token:", error);
        }
      },
    }),
    register: build.mutation<AuthResponse, RegisterRequest>({
      query: (userData) => ({
        url: "auth/register",
        method: "POST",
        body: userData,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Guardar token en localStorage
          if (typeof window !== "undefined" && data.token) {
            localStorage.setItem("authToken", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
          }
        } catch (error) {
          console.error("Error al guardar token:", error);
          // No hacer throw aquí, dejar que el error se propague
        }
      },
    }),
    getCurrentUser: build.query<CurrentUser, void>({
      query: () => ({
        url: "auth/me",
        method: "GET",
      }),
      providesTags: ["Auth"],
    }),
    changePassword: build.mutation<{ message: string }, ChangePasswordRequest>({
      query: (passwords) => ({
        url: "auth/change-password",
        method: "POST",
        body: passwords,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetCurrentUserQuery,
  useChangePasswordMutation,
} = authApi;

