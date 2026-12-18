"use client";

import { Avatar, Button, Chip, Popover } from "@heroui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import type { User } from "../types";

import { ROUTES } from "../constants/routes";

import { logout } from "../lib/api";

export default function AppHeader({ user }: { user: User }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => queryClient.clear(),
  });

  async function handleLogout() {
    await logoutMutation.mutateAsync();
    router.replace(ROUTES.LOGIN);
  }

  return (
    <header className="relative flex items-center justify-between border-b border-black/5 bg-white/70 px-6 py-3 backdrop-blur-sm">
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-indigo-500/40 via-rose-500/30 to-transparent" />

      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-rose-500">
          <FileText size={15} className="text-white" />
        </div>
        <span className="text-lg font-bold">Doc Assistant</span>
      </div>

      <Popover.Root>
  <Popover.Trigger>
    <Button variant="ghost" size="sm" isIconOnly aria-label="Account menu" className="rounded-full p-0">
      <Avatar size="sm" className="bg-gradient-to-br from-indigo-500 to-rose-500">
        <Avatar.Fallback className="bg-transparent text-white">{user.username.slice(0, 2).toUpperCase()}</Avatar.Fallback>
      </Avatar>
    </Button>
  </Popover.Trigger>
  <Popover.Content placement="bottom end" className="w-64">
    <Popover.Dialog>
      <div className="flex flex-col gap-3 p-1">
        <div className="flex items-center gap-3">
          <Avatar size="md" className="shrink-0 bg-gradient-to-br from-indigo-500 to-rose-500">
            <Avatar.Fallback className="bg-transparent text-white">
              {user.username.slice(0, 2).toUpperCase()}
            </Avatar.Fallback>
          </Avatar>
          <div className="flex flex-col items-start gap-1">
            <span className="truncate text-sm font-semibold">{user.username}</span>
            <Chip color={user.role === "admin" ? "accent" : "default"} size="sm">
              Access: {user.role === "admin" ? "Admin" : "Employee"}
            </Chip>
          </div>
        </div>
        <div className="w-full border-t border-black/10" />
        <Button variant="danger-soft" size="sm" fullWidth onPress={handleLogout}>
          <LogOut size={14} />
          Log out
        </Button>
      </div>
    </Popover.Dialog>
  </Popover.Content>
</Popover.Root>
    </header>
  );
}
