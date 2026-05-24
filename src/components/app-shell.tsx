"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  Wallet,
  Users,
  Settings,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/actions/auth";
import { WorkspaceSwitcher } from "@/components/workspace/workspace-switcher";
import { cn } from "@/lib/utils";

type Workspace = {
  id: string;
  mentor_name: string;
  commission_pct: number;
  brand_color: string | null;
};

interface Props {
  userName: string;
  userEmail: string;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  children: React.ReactNode;
}

const NAV = [
  { href: "/dashboard", label: "Mesa do Closer", icon: LayoutDashboard },
  { href: "/pipeline",  label: "Pipeline",       icon: ListChecks },
  { href: "/whatsapp",  label: "WhatsApp",       icon: MessageCircle },
  { href: "/comissao",  label: "Comissão",       icon: Wallet },
  { href: "/contatos",  label: "Contatos",       icon: Users }
];

export function AppShell({
  userName,
  userEmail,
  workspaces,
  activeWorkspaceId,
  children
}: Props) {
  const pathname = usePathname();

  const initials = (userName || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-60 border-r border-border bg-card/40 flex flex-col">
        <div className="px-5 py-5 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded border border-primary shadow-glow-cyan">
              <span className="font-display text-primary text-sm font-black">C</span>
            </div>
            <div>
              <p className="text-[10px] tracking-[3px] uppercase text-muted-foreground leading-none">
                closer
              </p>
              <p className="font-display font-black leading-none mt-1">
                .<span className="text-primary">OS</span>
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const isActive = pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <Link
            href="/configuracoes"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <Settings className="size-4" />
            Configurações
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 border-b border-border bg-card/30 backdrop-blur flex items-center justify-between px-6">
          <WorkspaceSwitcher
            workspaces={workspaces}
            activeWorkspaceId={activeWorkspaceId}
          />

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm leading-none">{userName}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{userEmail}</p>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-background font-display font-black text-sm">
              {initials}
            </div>
            <form action={signOut}>
              <Button
                variant="ghost"
                size="icon"
                type="submit"
                title="Sair"
              >
                <LogOut className="size-4" />
              </Button>
            </form>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
