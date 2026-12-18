"use client";

import { Spinner } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import type { Role, User } from "../types";

import { HOME_BY_ROLE, ROUTES } from "../constants/routes";

import { getMe } from "../lib/api";

export default function RequireRole({
  allowedRoles,
  children,
}: {
  allowedRoles: Role[];
  children: (user: User) => React.ReactNode;
}) {
  const router = useRouter();

  const {
    data: user,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });
  const isAllowed = !!user && allowedRoles.includes(user.role);

  useEffect(() => {
    if (isError) {
      router.replace(ROUTES.LOGIN);
    } else if (user && !isAllowed) {
      router.replace(HOME_BY_ROLE[user.role]);
    }
  }, [isError, user, isAllowed, router]);

  if (isLoading || !user || !isAllowed) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" color="accent" />
      </div>
    );
  }

  return <>{children(user)}</>;
}
