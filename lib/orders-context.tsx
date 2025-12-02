"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useAuth } from "./auth-context";

export interface Order {
  id: string;
  userId: string;
  trackingNumber: string;
  senderName: string;
  senderAddress: string;
  senderPhone: string;
  recipientName: string;
  recipientAddress: string;
  recipientPhone: string;
  packageWeight: string;
  packageDescription: string;
  deliveryType: "standard" | "express" | "overnight";
  status: "pending" | "approved" | "in-transit" | "delivered" | "cancelled";
  amount: number;
  createdAt: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

interface OrdersContextType {
  orders: Order[];
  addOrder: (order: Omit<Order, "id" | "userId" | "trackingNumber" | "createdAt" | "status">) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order["status"]) => Promise<void>;
  updateOrderAmount: (orderId: string, amount: number) => Promise<void>;
  getOrderById: (orderId: string) => Order | undefined;
  refreshOrders: () => Promise<void>;
  getOrderStats: () => {
    totalOrders: number;
    successfulOrders: number;
    cancelledOrders: number;
    totalSpent: number;
    monthlyData: { month: string; orders: number }[];
  };
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  // Defensive DbOrder shape
  type DbOrder = Record<string, unknown>;

  const refreshOrders = useCallback(async () => {
    if (!user) return;

    try {
      const response = await fetch(`/api/orders?userId=${user.id}&role=${user.role}`);
      const data = await response.json().catch(() => null);

      if (!response.ok || !data || !Array.isArray(data.orders)) {
        // nothing to do if server returns unexpected payload
        return;
      }

      const formattedOrders: Order[] = data.orders.map((orderRaw: DbOrder) => {
        const orderId = orderRaw["id"];
        const userId = orderRaw["user_id"];
        const amountRaw = orderRaw["amount"];

        const amount =
          typeof amountRaw === "number"
            ? amountRaw
            : typeof amountRaw === "string" && amountRaw.trim() !== ""
            ? Number.parseFloat(amountRaw)
            : 0;

        return {
          id: orderId == null ? "" : String(orderId),
          userId: userId == null ? "" : String(userId),
          trackingNumber: (orderRaw["tracking_number"] as string) || "",
          senderName: (orderRaw["sender_name"] as string) || "",
          senderAddress: (orderRaw["sender_address"] as string) || "",
          senderPhone: (orderRaw["sender_phone"] as string) || "",
          recipientName: (orderRaw["recipient_name"] as string) || "",
          recipientAddress: (orderRaw["recipient_address"] as string) || "",
          recipientPhone: (orderRaw["recipient_phone"] as string) || "",
          packageWeight: (orderRaw["package_weight"] as string) || "",
          packageDescription: (orderRaw["package_description"] as string) || "",
          deliveryType: ((orderRaw["delivery_type"] as string) || "standard") as
            | "standard"
            | "express"
            | "overnight",
          status: ((orderRaw["status"] as string) || "pending") as
            | "pending"
            | "approved"
            | "in-transit"
            | "delivered"
            | "cancelled",
          amount: Number.isFinite(amount) ? amount : 0,
          createdAt: (orderRaw["created_at"] as string) || "",
          deliveredAt: (orderRaw["delivered_at"] as string) || undefined,
          cancelledAt: (orderRaw["cancelled_at"] as string) || undefined,
        };
      });

      setOrders(formattedOrders);
    } catch (error) {
      // log error for debugging and to satisfy ESLint
       
      console.error("Fetch orders error:", error);
    }
  }, [user]);

  useEffect(() => {
    void refreshOrders();
  }, [user, refreshOrders]);

  const addOrder = async (orderData: Omit<Order, "id" | "userId" | "trackingNumber" | "createdAt" | "status">) => {
    if (!user) return;

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...orderData, userId: user.id }),
      });

      if (response.ok) {
        await refreshOrders();
      }
    } catch (error) {
       
      console.error("Add order error:", error);
    }
  };

  const cancelOrder = async (orderId: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await refreshOrders();
      }
    } catch (error) {
       
      console.error("Cancel order error:", error);
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order["status"]) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        await refreshOrders();
      }
    } catch (error) {
       
      console.error("Update order status error:", error);
    }
  };

  const updateOrderAmount = async (orderId: string, amount: number) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      if (response.ok) {
        await refreshOrders();
      }
    } catch (error) {
       
      console.error("Update order amount error:", error);
    }
  };

  const getOrderById = (orderId: string) => {
    return orders.find((order) => order.id === orderId);
  };

  const getOrderStats = () => {
    const successfulOrders = orders.filter((o) => o.status === "delivered").length;
    const cancelledOrders = orders.filter((o) => o.status === "cancelled").length;
    const totalSpent = orders.filter((o) => o.status === "delivered").reduce((sum, o) => sum + o.amount, 0);

    // Generate monthly data for the last 6 months
    const monthlyData: { month: string; orders: number }[] = [];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = months[date.getMonth()];
      const monthOrders = orders.filter((order) => {
        const orderDate = new Date(order.createdAt);
        return orderDate.getMonth() === date.getMonth() && orderDate.getFullYear() === date.getFullYear();
      }).length;

      monthlyData.push({ month: monthName, orders: monthOrders });
    }

    return {
      totalOrders: orders.length,
      successfulOrders,
      cancelledOrders,
      totalSpent,
      monthlyData,
    };
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        addOrder,
        cancelOrder,
        updateOrderStatus,
        updateOrderAmount,
        getOrderById,
        refreshOrders,
        getOrderStats,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (context === undefined) {
    throw new Error("useOrders must be used within an OrdersProvider");
  }
  return context;
}
