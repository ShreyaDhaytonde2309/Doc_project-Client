"use client";

import { Spinner, toast } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Eye, EyeOff, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import type { Role } from "../types";

import { ROLE_COPY, ROLE_STYLES } from "../constants/login";
import { HOME_BY_ROLE } from "../constants/routes";

import { getMe, login, SESSION_EXPIRED_KEY } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: user, isLoading: isCheckingSession } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });

  useEffect(() => {
    if (user) {
      router.replace(HOME_BY_ROLE[user.role]);
    }
  }, [user, router]);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_EXPIRED_KEY)) {
      sessionStorage.removeItem(SESSION_EXPIRED_KEY);
      toast.warning("Your session has expired. Please log in again.");
    }
  }, []);

  const loginMutation = useMutation({
    mutationFn: ({
      username,
      password,
      role,
      rememberMe,
    }: {
      username: string;
      password: string;
      role: Role;
      rememberMe: boolean;
    }) => login(username, password, role, rememberMe),
  });
  const [selectedRole, setSelectedRole] = useState<Role>("employee");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");

  const copy = ROLE_COPY[selectedRole];
  const styles = ROLE_STYLES[selectedRole];

  if (isCheckingSession || user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" color="accent" />
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      const user = await loginMutation.mutateAsync({ username, password, role: selectedRole, rememberMe });
      queryClient.setQueryData(["me"], user);
      router.replace(HOME_BY_ROLE[user.role]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-3xl border border-black/5 bg-white p-8 shadow-xl shadow-black/5">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-rose-500">
            <FileText size={16} className="text-white" />
          </div>
          <span className="text-xl font-bold">Doc Assistant</span>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2">
          {(["employee", "admin"] as Role[]).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setSelectedRole(role)}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold capitalize transition ${
                selectedRole === role ? styles.tab : "border-black/10 text-current/50 hover:text-current/70"
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <h1 className="text-2xl font-bold">{copy.heading}</h1>
        <p className="mt-1 text-sm text-current/60">{copy.description}</p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="username" className="text-xs font-semibold tracking-widest text-current/40 uppercase">
              Username
            </label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className={`w-full rounded-xl border border-black/10 bg-black/[0.02] px-4 py-3 text-sm outline-none focus:border-transparent focus:ring-2 ${styles.ring}`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-xs font-semibold tracking-widest text-current/40 uppercase">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`w-full rounded-xl border border-black/10 bg-black/[0.02] px-4 py-3 pr-11 text-sm outline-none focus:border-transparent focus:ring-2 ${styles.ring}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-current/40 hover:text-current/70"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-current/60">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-black/20"
            />
            Remember me
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white transition disabled:opacity-60 ${styles.button}`}
          >
            {loginMutation.isPending ? "Signing in..." : "Sign In"}
            {!loginMutation.isPending && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-current/40">Need access? Contact your admin.</p>
      </div>
    </div>
  );
}
