"use client";

import { createContext, useContext } from "react";

export const DashboardAccessContext = createContext({ allowed: true });

export default function useDashboardAccess() {
  return useContext(DashboardAccessContext);
}
