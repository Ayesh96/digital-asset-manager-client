import logo from '@/assets/logo.svg';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { BarChart3, ChevronDown, CreditCard, Home, LogOut, Menu, Share2, Upload, User, Settings } from "lucide-react";
import { Link, useLocation } from "wouter";
import { getFileUrl, cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { NotificationPopover } from "./notification-popover";
import { ModeToggle } from "../mode-toggle";

export function Navigation({ maxWidthClass = 'max-w-7xl' }: { maxWidthClass?: string }) {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();

  const allNavItems = [
    { href: "/", label: "Dashboard", icon: Home, roles: ["owner", "admin", "member"] },
    { href: "/upload", label: "Upload", icon: Upload, roles: ["owner", "admin", "member"] },
    { href: "/analytics", label: "Analytics", icon: BarChart3, roles: ["owner"] },
    { href: "/team", label: "Team", icon: User, roles: ["owner", "admin"] },
    { href: "/settings/workspace", label: "Workspace", icon: Settings, roles: ["owner"] },
    { href: "/settings/sharing", label: "Public Links", icon: Share2, roles: ["owner", "admin", "member"] },
    { href: "/billing", label: "Billing", icon: CreditCard, roles: ["owner", "admin"] },
  ];

  const navItems = allNavItems.filter(item => item.roles.includes(user?.role || ""));

  const isActive = (href: string) => {
    if (href === "/") {
      return location === "/";
    }
    return location.startsWith(href);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="bg-background backdrop-blur-xl border-b border-border/50 sticky top-0 z-40">
      <div className={cn("px-4 sm:px-6 lg:px-8 mx-auto w-full", maxWidthClass)}>
        <div className="flex justify-between items-center h-16">
          <div className="flex flex-1 items-center">
            {/* Mobile Navigation Toggle */}
            <div className="lg:hidden mr-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="p-2">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[280px] sm:w-[320px]">
                  <div className="flex items-center mt-4 mb-8">
                    <div className="h-8 w-8 rounded-sm flex items-center justify-center">
                      <img src={logo} alt="Logo" className="h-8 w-8" />
                    </div>
                    <h1 className="ml-3 text-xl font-semibold text-foreground">Digital Asset Manager</h1>
                  </div>
                  <nav className="flex flex-col space-y-2">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${isActive(item.href)
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            }`}
                        >
                          <Icon className="mr-3 h-5 w-5" />
                          {item.label}
                        </Link>
                      );
                    })}
                  </nav>
                </SheetContent>
              </Sheet>
            </div>

            {/* Logo */}
            <Link href="/" className="flex items-center">
              <div className="h-8 w-8 rounded-sm flex items-center justify-center">
                <img src={logo} alt="Logo" className="h-8 w-8" style={{
                  // filter: 'invert(1) sepia(1) saturate(0) brightness(2)',
                }} />
              </div>
              <h1 className="ml-3 text-xl font-semibold text-foreground hidden xl:block">Digital Asset Manager</h1>
            </Link>

            {/* Navigation Tabs (Desktop) */}
            <nav className="hidden lg:flex ml-4 lg:ml-8 space-x-2 xl:space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center px-1 pt-1 text-sm lg:text-[13px] xl:text-sm font-bold border-b-2 transition-all duration-300 ${isActive(item.href)
                      ? "text-primary border-primary shadow-[0_2px_0_0_rgba(var(--primary-rgb),0.1)]"
                      : "text-muted-foreground/60 hover:text-foreground border-transparent hover:border-border"
                      }`}
                  >
                    <Icon className="lg:mr-1 xl:mr-2 h-4 w-4 xl:h-[18px] xl:w-[18px] opacity-70" />
                    <span className="lg:hidden xl:inline">{item.label}</span>
                    <span className="hidden lg:inline xl:hidden">{item.label === "Public Links" ? "Links" : item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <ModeToggle />
            <NotificationPopover />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center text-sm focus:outline-none focus:ring-2 focus:ring-primary p-1.5 sm:p-2 rounded-xl transition-all hover:bg-muted/80">
                  <Avatar className="h-8 w-8 xl:h-9 xl:w-9 border-2 border-background shadow-sm">
                    <AvatarImage src={getFileUrl(user?.avatar || "")} alt={user?.name || ""} />
                    <AvatarFallback className="font-black text-xs">
                      {user?.name ? user.name.split(' ').filter((_, i, arr) => i === 0 || i === arr.length - 1).map(n => n[0]).join('') : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="ml-2.5 text-foreground font-bold hidden sm:block xl:text-base">{user?.username}</span>
                  <ChevronDown className="ml-1.5 h-4 w-4 text-muted-foreground/40" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{user?.name}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
