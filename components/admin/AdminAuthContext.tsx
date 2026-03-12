"use client"

import {
  createContext,
  useContext,
  type ReactNode,
} from "react"
import type { AdminAuth } from "@/lib/auth/admin-roles"

const AdminAuthContext = createContext<AdminAuth | null>(null)

export function AdminAuthProvider({
  auth,
  children,
}: {
  auth: AdminAuth | null
  children: ReactNode
}) {
  return (
    <AdminAuthContext.Provider value={auth}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth(): AdminAuth | null {
  return useContext(AdminAuthContext)
}
