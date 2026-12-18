"use client";

import { Spinner } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { HOME_BY_ROLE, ROUTES } from "./constants/routes";

import { getMe } from "./lib/api";

export default function Home() {
  const router = useRouter();

  const { data: user, isError } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });

  useEffect(() => {
    if (user) {
      router.replace(HOME_BY_ROLE[user.role] ?? ROUTES.LOGIN);
    } else if (isError) {
      router.replace(ROUTES.LOGIN);
    }
  }, [user, isError, router]);

  return (
    <div className="flex flex-1 items-center justify-center">
      <Spinner size="lg" color="accent" />
    </div>
  );
}
