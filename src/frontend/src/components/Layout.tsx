import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Coins,
  LayoutGrid,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetMyProfile, useIsAdmin } from "../hooks/useQueries";

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { login, clear, identity, loginStatus } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: isAdmin } = useIsAdmin();
  const { data: profile } = useGetMyProfile();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    {
      to: "/board",
      label: "Task Board",
      icon: LayoutGrid,
      ocid: "nav.board_link",
    },
    {
      to: "/my-tasks",
      label: "My Tasks",
      icon: ListChecks,
      ocid: "nav.my_tasks_link",
      requiresAuth: true,
    },
    {
      to: "/profile",
      label: "Profile",
      icon: User,
      ocid: "nav.profile_link",
      requiresAuth: true,
    },
    ...(isAdmin
      ? [
          {
            to: "/admin",
            label: "Admin",
            icon: ShieldCheck,
            ocid: "nav.admin_link",
            requiresAuth: true,
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/board" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center glow-gold">
              <Coins className="w-4 h-4 text-gold" />
            </div>
            <span className="font-display font-700 text-lg tracking-tight">
              Task<span className="text-gold">Quest</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                data-ocid={link.ocid}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? "bg-primary/15 text-gold"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <link.icon className="w-3.5 h-3.5" />
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isLoggedIn && profile && (
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 border border-primary/20">
                <Coins className="w-3.5 h-3.5 text-gold" />
                <span className="text-sm font-semibold text-gold">
                  {Number(profile.totalPoints).toLocaleString()}
                </span>
              </div>
            )}
            {isLoggedIn ? (
              <Button
                variant="outline"
                size="sm"
                onClick={clear}
                data-ocid="nav.logout_button"
                className="hidden md:flex border-border/60 text-muted-foreground hover:text-foreground"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" />
                Logout
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={login}
                disabled={loginStatus === "logging-in"}
                data-ocid="nav.login_button"
                className="hidden md:flex bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <LogIn className="w-3.5 h-3.5 mr-1.5" />
                Login
              </Button>
            )}
            {/* Mobile menu toggle */}
            <button
              type="button"
              className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-border bg-background"
            >
              <div className="container mx-auto px-4 py-3 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    data-ocid={link.ocid}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      location.pathname === link.to
                        ? "bg-primary/15 text-gold"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                ))}
                <div className="pt-2 border-t border-border mt-1">
                  {isLoggedIn ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clear}
                      data-ocid="nav.logout_button"
                      className="w-full"
                    >
                      <LogOut className="w-3.5 h-3.5 mr-1.5" />
                      Logout
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={login}
                      data-ocid="nav.login_button"
                      className="w-full bg-primary text-primary-foreground"
                    >
                      <LogIn className="w-3.5 h-3.5 mr-1.5" />
                      Login
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main */}
      <main className="flex-1 container mx-auto px-4 py-8">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with{" "}
          <span className="text-gold">♥</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-muted hover:text-gold transition-colors"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}

export function CategoryBadge({ category }: { category: string }) {
  const colors: Record<string, string> = {
    Design: "bg-chart-4/20 text-purple-300 border-purple-500/30",
    Writing: "bg-chart-3/20 text-emerald-300 border-emerald-500/30",
    Development: "bg-chart-2/20 text-cyan-300 border-cyan-500/30",
    Research: "bg-chart-5/20 text-orange-300 border-orange-500/30",
    Other: "bg-muted text-muted-foreground border-border",
  };
  const cls = colors[category] ?? colors.Other;
  return (
    <Badge variant="outline" className={`text-xs font-medium border ${cls}`}>
      {category}
    </Badge>
  );
}
