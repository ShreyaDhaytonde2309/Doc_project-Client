import type { Role } from "../types";

export const ROLE_COPY: Record<Role, { heading: string; description: string }> = {
  employee: {
    heading: "Welcome back",
    description: "Sign in to search documents and ask questions.",
  },
  admin: {
    heading: "Admin Access",
    description: "Restricted to document administrators only.",
  },
};

export const ROLE_STYLES: Record<Role, { tab: string; button: string; ring: string }> = {
  employee: {
    tab: "border-indigo-500/30 bg-indigo-500/10 text-indigo-600",
    button: "bg-gradient-to-r from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-500/25",
    ring: "focus:ring-indigo-400/50",
  },
  admin: {
    tab: "border-violet-500/30 bg-violet-500/10 text-violet-600",
    button: "bg-gradient-to-r from-violet-500 to-violet-700 shadow-lg shadow-violet-500/25",
    ring: "focus:ring-violet-400/50",
  },
};
