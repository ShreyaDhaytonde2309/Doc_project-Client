import type { User } from "../types";

import AppHeader from "./AppHeader";
import Sidebar from "./Sidebar";

export default function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AppHeader user={user} />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar role={user.role} />
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
