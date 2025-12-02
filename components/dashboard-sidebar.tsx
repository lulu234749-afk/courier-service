"use client";

import Link from "next/link";
import { usePathname } from "next/navigation"; // ✅ Removed useRouter
import { useLocale } from "next-intl";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import {
  Package,
  LayoutDashboard,
  PlusCircle,
  History,
  LogOut,
  User,
  Users,
  MessageSquare,
  Settings,
  ShieldCheck,
  MapPin,
  BarChart3,
  Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";

const customerNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "New Order", href: "/dashboard/new-order", icon: PlusCircle },
  { name: "Order History", href: "/dashboard/orders", icon: History },
  { name: "Support", href: "/dashboard/support", icon: MessageSquare },
];

const adminNavigation = [
  { name: "Admin Dashboard", href: "/admin", icon: ShieldCheck },
  { name: "Manage Orders", href: "/admin/orders", icon: Package },
  { name: "Tracking Management", href: "/admin/tracking", icon: MapPin },
  { name: "Customer Support", href: "/admin/support", icon: MessageSquare },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { name: "Branding", href: "/admin/branding", icon: Palette },
  { name: "Settings", href: "/admin/settings", icon: Settings },
  { name: "All Users", href: "/admin/users", icon: Users },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  // ✅ REMOVED: const router = useRouter(); (not needed)
  const locale = useLocale();
  const { user, logout } = useAuth();

  const navigation = user?.role === "admin" ? adminNavigation : customerNavigation;

  const handleLogout = () => {
    logout(); // ✅ logout() already handles locale-aware redirect
  };

  // ✅ Helper function to check if link is active (handles locale prefix)
  const isLinkActive = (href: string) => {
    const fullHref = `/${locale}${href}`;
    return pathname === fullHref || pathname.startsWith(`${fullHref}/`);
  };

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-card">
      {/* Header */}
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <Package className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="text-lg font-bold">JINGO EXPRESS DELIVERY</span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {navigation.map((item) => {
          const Icon = item.icon;
          const fullHref = `/${locale}${item.href}`; // ✅ Add locale prefix
          const isActive = isLinkActive(item.href);

          return (
            <Link
              key={item.name}
              href={fullHref}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Profile & Logout */}
      <div className="border-t p-4">
        {user && (
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-muted px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
              <User className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
              {user.role === "admin" && (
                <span className="mt-1 inline-block rounded bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                  Admin
                </span>
              )}
            </div>
          </div>
        )}
        <Button
          variant="outline"
          className="w-full"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}