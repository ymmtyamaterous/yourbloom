import { Link } from "@tanstack/react-router";

import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

export default function Header() {
  const navLinks = [
    { to: "/plants", label: "花図鑑" },
    { to: "/quiz", label: "クイズ" },
  ] as const;

  return (
    <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-[20px] border-b border-border/30">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="font-serif text-2xl font-medium text-primary tracking-tight group-hover:opacity-80 transition-opacity">
              君の花図鑑
            </span>
            <span className="hidden sm:inline text-xs font-sans text-muted-foreground tracking-[0.15em] uppercase mt-1">
              Your Bloom
            </span>
          </Link>

          {/* Center Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="font-sans text-sm font-medium text-foreground/70 hover:text-primary transition-colors tracking-wide"
                activeProps={{ className: "text-primary" }}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <ModeToggle />
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
