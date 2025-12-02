"use client";

import { useEffect, useState, type ComponentType } from "react";
import { useOrders, type Order } from "@/lib/orders-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Package, CheckCircle, XCircle, Clock, Truck, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, updateOrderAmount, refreshOrders } = useOrders();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [editStatus, setEditStatus] = useState<Order["status"]>("pending");
  const [editAmount, setEditAmount] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    // include refreshOrders in deps so lint doesn't complain; it's stable in typical contexts
    refreshOrders();
  }, [refreshOrders]);

  type BadgeConfig = {
    variant: "secondary" | "default" | "destructive";
    icon: ComponentType<{ className?: string }>;
    label: string;
  };

  const getStatusBadge = (status: Order["status"]) => {
    const variants: Record<Order["status"], BadgeConfig> = {
      pending: { variant: "secondary", icon: Clock, label: "Pending" },
      approved: { variant: "default", icon: CheckCircle, label: "Approved" },
      "in-transit": { variant: "default", icon: Truck, label: "In Transit" },
      delivered: { variant: "default", icon: CheckCircle, label: "Delivered" },
      cancelled: { variant: "destructive", icon: XCircle, label: "Cancelled" },
    };

    const config = variants[status];
    
    // Add a check to ensure config exists
    if (!config) {
      // Return a default badge if status is not found in variants
      return (
        <Badge variant="secondary" className="flex w-fit items-center gap-1">
          <Clock className="h-3 w-3" />
          {status}
        </Badge>
      );
    }

    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex w-fit items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditAmount(String(order.amount ?? ""));
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedOrder) return;

    try {
      // Update status if changed
      if (editStatus !== selectedOrder.status) {
        await updateOrderStatus(selectedOrder.id, editStatus);
      }

      // Update amount if changed
      const newAmount = Number.parseFloat(editAmount);
      if (!Number.isNaN(newAmount) && newAmount !== selectedOrder.amount) {
        await updateOrderAmount(selectedOrder.id, newAmount);
      }

      toast.success("Order updated successfully");
      setIsEditDialogOpen(false);
      await refreshOrders();
    } catch (error) {
      // use error so linter doesn't complain and log for debugging
       
      console.error("handleSaveEdit error:", error);
      toast.error("Failed to update order");
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;

    try {
      await updateOrderStatus(selectedOrder.id, "cancelled");
      toast.success("Order cancelled successfully");
      setIsCancelDialogOpen(false);
      await refreshOrders();
    } catch (error) {
       
      console.error("handleCancelOrder error:", error);
      toast.error("Failed to cancel order");
    }
  };

  const filteredOrders = filterStatus === "all" ? orders : orders.filter((o) => o.status === filterStatus);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manage Orders</h1>
          <p className="text-muted-foreground">View and manage all customer orders</p>
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="in-transit">In Transit</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium">No orders found</p>
              <p className="text-sm text-muted-foreground">Orders will appear here once customers place them</p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            // guard against missing fields
            const createdAt = order.createdAt ? new Date(order.createdAt) : new Date();
            const deliveryType = order.deliveryType ? String(order.deliveryType) : "";

            return (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Order #{order.trackingNumber}</CardTitle>
                      <CardDescription>
                        Placed on {createdAt.toLocaleDateString()} at {createdAt.toLocaleTimeString()}
                      </CardDescription>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="mb-2 font-semibold">Sender Information</h4>
                      <p className="text-sm">
                        <span className="font-medium">Name:</span> {order.senderName}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Phone:</span> {order.senderPhone}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Address:</span> {order.senderAddress}
                      </p>
                    </div>
                    <div>
                      <h4 className="mb-2 font-semibold">Recipient Information</h4>
                      <p className="text-sm">
                        <span className="font-medium">Name:</span> {order.recipientName}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Phone:</span> {order.recipientPhone}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Address:</span> {order.recipientAddress}
                      </p>
                    </div>
                    <div>
                      <h4 className="mb-2 font-semibold">Package Details</h4>
                      <p className="text-sm">
                        <span className="font-medium">Weight:</span> {order.packageWeight}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Description:</span> {order.packageDescription}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Delivery Type:</span>{" "}
                        {deliveryType ? deliveryType.charAt(0).toUpperCase() + deliveryType.slice(1) : ""}
                      </p>
                    </div>
                    <div>
                      <h4 className="mb-2 font-semibold">Payment</h4>
                      <p className="text-lg font-bold text-primary">${Number(order.amount ?? 0).toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button onClick={() => handleEditOrder(order)} variant="default" size="sm">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Order
                    </Button>
                    {order.status !== "cancelled" && order.status !== "delivered" && (
                      <Button
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsCancelDialogOpen(true);
                        }}
                        variant="destructive"
                        size="sm"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Cancel Order
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Edit Order Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
            <DialogDescription>Update order status and amount</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="status">Order Status</Label>
              <Select value={editStatus} onValueChange={(value) => setEditStatus(value as Order["status"])}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="in-transit">In Transit</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="amount">Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Order Confirmation */}
      <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Order</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel order #{selectedOrder?.trackingNumber}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, keep order</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelOrder} className="bg-destructive text-destructive-foreground">
              Yes, cancel order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}