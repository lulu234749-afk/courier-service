"use client";

import { useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, CheckCircle, XCircle, Clock, Users, MessageSquare } from "lucide-react";

interface AdminStats {
  totalOrders: number;
  pendingOrders: number;
  approvedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalUsers: number;
}

type StatCard = {
  title: string;
  value: number;
  icon: ComponentType<{ className?: string }>;
  description: string;
  color: string;
};

export default function AdminDashboardPage() {
  const locale = useLocale();
  const [stats, setStats] = useState<AdminStats>({
    totalOrders: 0,
    pendingOrders: 0,
    approvedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    totalUsers: 0,
  });

  useEffect(() => {
    // Fetch admin statistics
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/admin/stats");
        if (response.ok) {
          const data = await response.json();
          setStats(data.stats);
        }
      } catch (error) {
        console.error("Failed to fetch admin stats:", error);
      }
    };

    fetchStats();
  }, []);

  const statCards: StatCard[] = [
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: Package,
      description: "All orders in system",
      color: "text-blue-600",
    },
    {
      title: "Pending Approval",
      value: stats.pendingOrders,
      icon: Clock,
      description: "Awaiting admin action",
      color: "text-yellow-600",
    },
    {
      title: "Delivered",
      value: stats.deliveredOrders,
      icon: CheckCircle,
      description: "Successfully completed",
      color: "text-green-600",
    },
    {
      title: "Cancelled",
      value: stats.cancelledOrders,
      icon: XCircle,
      description: "Cancelled orders",
      color: "text-red-600",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      description: "Registered customers",
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage orders, users, and system settings</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common administrative tasks</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Link
            href={`/${locale}/admin/orders`}
            className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent"
          >
            <Package className="h-8 w-8 text-primary" />
            <div>
              <p className="font-medium">Manage Orders</p>
              <p className="text-sm text-muted-foreground">Approve, update, or cancel orders</p>
            </div>
          </Link>

          <Link
            href={`/${locale}/admin/support`}
            className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent"
          >
            <MessageSquare className="h-8 w-8 text-primary" />
            <div>
              <p className="font-medium">Customer Support</p>
              <p className="text-sm text-muted-foreground">Chat with customers about orders</p>
            </div>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}