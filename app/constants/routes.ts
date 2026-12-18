export const ROUTES = {
  LOGIN: "/login",
  ADMIN_UPLOADS: "/admin/uploads",
  ADMIN_LIBRARY: "/admin/library",
  LIBRARY: "/library",
  CHAT: "/chatbot",
} as const;

export const HOME_BY_ROLE = {
  admin: ROUTES.ADMIN_UPLOADS,
  employee: ROUTES.CHAT,
} as const;
