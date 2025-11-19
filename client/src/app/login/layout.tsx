"use client";

import React from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import StoreProvider from "../redux";

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StoreProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </StoreProvider>
  );
}

