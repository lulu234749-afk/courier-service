"use client"

import { useState } from "react"
import { useOrders } from "@/lib/orders-context"
import { useAuth } from "@/lib/auth-context"
import { generateReceipt } from "@/lib/pdf-generator"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { Package, MapPin, User, Weight, Calendar, DollarSign, Download, XCircle, Eye } from "lucide-react"
import type { Order } from "@/lib/orders-context"

export default function OrdersPage() {
  const { orders, cancelOrder } = useOrders()
  const { user } = useAuth()
  const { toast } = useToast()
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [orderToCancelId, setOrderToCancelId] = useState<string | null>(null)

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20"
      case "in-transit":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
      case "delivered":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20"
      case "cancelled":
        return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20"
    }
  }

  const handleCancelOrder = () => {
    if (orderToCancelId) {
      cancelOrder(orderToCancelId)
      toast({
        title: "Order cancelled",
        description: "Your order has been cancelled successfully.",
      })
      setCancelDialogOpen(false)
      setOrderToCancelId(null)
    }
  }

  const handleDownloadReceipt = (order: Order) => {
    if (user) {
      generateReceipt(order, user.name)
      toast({
        title: "Receipt generated",
        description: "Your receipt has been opened in a new window.",
      })
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Order History</h1>
        <p className="text-muted-foreground">View and manage all your courier orders</p>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Package className="mb-4 h-16 w-16 text-muted-foreground/50" />
            <h3 className="mb-2 text-lg font-semibold">No orders yet</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              You haven't placed any courier orders yet. Start by creating your first order.
            </p>
            <Button onClick={() => (window.location.href = "/dashboard/new-order")}>Place New Order</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders
            .slice()
            .reverse()
            .map((order) => (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="bg-muted/30">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <CardTitle className="text-lg">Order #{order.trackingNumber}</CardTitle>
                      <CardDescription className="mt-1 flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(order.status)} variant="outline">
                        {order.status.replace("-", " ").toUpperCase()}
                      </Badge>
                      <Badge variant="secondary" className="capitalize">
                        {order.deliveryType}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">Sender</p>
                          <p className="text-sm text-muted-foreground">{order.senderName}</p>
                          <p className="text-xs text-muted-foreground">{order.senderPhone}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">From</p>
                          <p className="text-xs text-muted-foreground">{order.senderAddress}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">Recipient</p>
                          <p className="text-sm text-muted-foreground">{order.recipientName}</p>
                          <p className="text-xs text-muted-foreground">{order.recipientPhone}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">To</p>
                          <p className="text-xs text-muted-foreground">{order.recipientAddress}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-4 border-t pt-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Weight className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Weight:</span>
                      <span className="font-medium">{order.packageWeight} kg</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Amount:</span>
                      <span className="font-medium">${order.amount.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Button>
                    {order.status === "delivered" && (
                      <Button variant="outline" size="sm" onClick={() => handleDownloadReceipt(order)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download Receipt
                      </Button>
                    )}
                    {order.status !== "delivered" && order.status !== "cancelled" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-transparent text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => {
                          setOrderToCancelId(order.id)
                          setCancelDialogOpen(true)
                        }}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Cancel Order
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      )}

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>Complete information about your courier order</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid gap-4 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Tracking Number</span>
                  <span className="font-mono text-sm">{selectedOrder.trackingNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Status</span>
                  <Badge className={getStatusColor(selectedOrder.status)} variant="outline">
                    {selectedOrder.status.replace("-", " ").toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Delivery Type</span>
                  <span className="text-sm capitalize">{selectedOrder.deliveryType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Amount</span>
                  <span className="text-sm font-semibold">${selectedOrder.amount.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">Package Information</h4>
                <div className="rounded-lg border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">Weight</span>
                    <span className="text-sm">{selectedOrder.packageWeight} kg</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Description</span>
                    <p className="mt-1 text-sm text-muted-foreground">{selectedOrder.packageDescription}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-semibold">Sender Details</h4>
                  <div className="rounded-lg border p-4 text-sm">
                    <p className="font-medium">{selectedOrder.senderName}</p>
                    <p className="text-muted-foreground">{selectedOrder.senderPhone}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{selectedOrder.senderAddress}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold">Recipient Details</h4>
                  <div className="rounded-lg border p-4 text-sm">
                    <p className="font-medium">{selectedOrder.recipientName}</p>
                    <p className="text-muted-foreground">{selectedOrder.recipientPhone}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{selectedOrder.recipientAddress}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedOrder(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Order Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this order? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              No, Keep Order
            </Button>
            <Button variant="destructive" onClick={handleCancelOrder}>
              Yes, Cancel Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  )
}
