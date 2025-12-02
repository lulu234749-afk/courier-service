"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Package } from "lucide-react";

interface Order {
  id: number;
  tracking_number: string;
  recipient_name: string;
  status: string;
  current_location: string | null;
}

export default function AdminTrackingPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  /**
   * Fetch all orders (Admin Mode)
   */
  const fetchOrders = useCallback(async () => {
    try {
      console.log("[TRACKING PAGE] Fetching orders...");
      const response = await fetch("/api/orders?role=admin", {
        headers: {
          "x-user-role": "admin", // ✅ Tell backend this is an admin request
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("[TRACKING PAGE] Failed fetching orders:", errorData);
        toast({
          title: "Error",
          description: "Failed to load orders. Please try again.",
          variant: "destructive",
        });
        return;
      }

      const data = await response.json();
      console.log("[TRACKING PAGE] Received data:", data);
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      console.error("[TRACKING PAGE] Fetch orders error:", err);
      toast({
        title: "Error",
        description: "Could not connect to server.",
        variant: "destructive",
      });
    }
  }, [toast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  /**
   * Update tracking info for a selected order
   */
  const handleUpdateTracking = async () => {
    if (!selectedOrder || !status) {
      toast({
        title: "Error",
        description: "Please select an order and status.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      console.log("[TRACKING PAGE] Updating tracking:", {
        orderId: selectedOrder.id,
        status,
        location,
        description,
      });

      const response = await fetch("/api/admin/tracking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": "admin",
        },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          status,
          location,
          description,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("[TRACKING PAGE] Update failed:", errorData);
        throw new Error(errorData.error || "Failed to update tracking.");
      }

      toast({
        title: "Success",
        description: "Tracking information updated successfully.",
      });

      setLocation("");
      setDescription("");
      await fetchOrders();
    } catch (err) {
      console.error("[TRACKING PAGE] Update tracking error:", err);
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to update tracking information.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Tracking Management</h1>
        <p className="text-muted-foreground">
          Update real-time tracking information for customer orders.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Orders List */}
        <Card>
          <CardHeader>
            <CardTitle>Active Orders ({orders.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No orders found</p>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {orders
                  .filter(
                    (order) =>
                      order.status !== "delivered" && order.status !== "cancelled",
                  )
                  .map((order) => (
                    <button
                      key={order.id}
                      onClick={() => {
                        setSelectedOrder(order);
                        setStatus(order.status);
                        setLocation(order.current_location || "");
                      }}
                      className={`w-full text-left p-4 rounded-lg border transition-colors ${
                        selectedOrder?.id === order.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-accent"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold flex items-center gap-2">
                            <Package className="h-4 w-4" />
                            {order.tracking_number}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {order.recipient_name}
                          </p>
                          {order.current_location && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3" />
                              {order.current_location}
                            </p>
                          )}
                        </div>
                        <span className="text-xs px-2 py-1 rounded-full bg-secondary capitalize">
                          {order.status}
                        </span>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Update Form */}
        <Card>
          <CardHeader>
            <CardTitle>Update Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedOrder ? (
              <div className="space-y-4">
                <div>
                  <Label>Selected Order</Label>
                  <p className="text-sm font-medium mt-1">
                    {selectedOrder.tracking_number}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedOrder.recipient_name}
                  </p>
                </div>

                <div>
                  <Label htmlFor="status">Status *</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="in-transit">In Transit</SelectItem>
                      <SelectItem value="out-for-delivery">Out for Delivery</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="location">Current Location</Label>
                  <Input
                    id="location"
                    placeholder="e.g., New York Distribution Center"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Additional details about this status update..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <Button
                  onClick={handleUpdateTracking}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? "Updating..." : "Update Tracking"}
                </Button>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-12">
                Select an order to update tracking information.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
