"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  MapPin,
  Calendar,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  User,
  Home,
} from "lucide-react";

interface TrackingHistory {
  status: string;
  location: string | null;
  description: string | null;
  created_at: string;
}

interface OrderDetails {
  id: number;
  tracking_number: string;
  sender_name: string;
  sender_address: string;
  recipient_name: string;
  recipient_address: string;
  package_weight: string;
  package_description: string;
  delivery_type: string;
  status: string;
  amount: number;
  current_location: string | null;
  estimated_delivery: string | null;
  created_at: string;
  updated_at: string;
  delivered_at: string | null;
  customer_name: string;
  customer_email: string;
}

export default function TrackPage() {
  const searchParams = useSearchParams();
  const [trackingNumber, setTrackingNumber] = useState(searchParams.get("id") || "");
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [history, setHistory] = useState<TrackingHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // fetchTrack is stable via useCallback and accepts an optional id override.
  const fetchTrack = useCallback(
    async (id?: string) => {
      const trackId = (id ?? trackingNumber).trim();
      if (!trackId) {
        setError("Please enter a tracking number");
        return;
      }

      setLoading(true);
      setError("");
      setOrder(null);
      setHistory([]);

      try {
        const encodedId = encodeURIComponent(trackId);
        const response = await fetch(`/api/track/${encodedId}`);
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          setError((data && (data.error || data.message)) || "Order not found");
          return;
        }

        if (!data || !data.order) {
          setError("Invalid response from server");
          return;
        }

        setOrder(data.order as OrderDetails);
        setHistory(Array.isArray(data.history) ? data.history : []);
      } catch (err) {
        // log the caught error so ESLint doesn't complain and we still keep useful logs
         
        console.error("Failed to fetch tracking information:", err);
        setError("Failed to fetch tracking information");
      } finally {
        setLoading(false);
      }
    },
    [trackingNumber],
  );

  // If there's an `id` in the URL, run a track on mount / when search params change.
  useEffect(() => {
    const id = searchParams.get("id");
    if (id) {
      setTrackingNumber(id);
      // call the stable fetchTrack callback
      fetchTrack(id);
    }
  }, [searchParams, fetchTrack]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "delivered":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "cancelled":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "in-transit":
      case "out-for-delivery":
        return <Truck className="h-5 w-5 text-blue-600" />;
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      approved: "default",
      "in-transit": "default",
      "out-for-delivery": "default",
      delivered: "default",
      cancelled: "destructive",
    };

    return (
      <Badge variant={variants[status] || "secondary"} className="capitalize">
        {status.replace("-", " ")}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />

      <div className="flex-1 bg-secondary/30 py-12">
        <div className="container mx-auto px-4">
          {/* Search Section */}
          <Card className="max-w-2xl mx-auto mb-8">
            <CardHeader>
              <CardTitle className="text-2xl text-center">Track Your Shipment</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  fetchTrack();
                }}
                className="flex gap-2"
              >
                <Input
                  type="text"
                  placeholder="Enter Tracking Number"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90">
                  {loading ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Tracking...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Track
                    </>
                  )}
                </Button>
              </form>
              {error && <p className="text-destructive text-sm mt-2">{error}</p>}
            </CardContent>
          </Card>

          {/* Order Details */}
          {order && (
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Status Card */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Shipment Status</CardTitle>
                    {getStatusBadge(order.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Package className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Tracking Number</p>
                          <p className="font-semibold">{order.tracking_number}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Current Location</p>
                          <p className="font-semibold">{order.current_location || "Processing"}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Estimated Delivery</p>
                          <p className="font-semibold">
                            {order.estimated_delivery ? new Date(order.estimated_delivery).toLocaleDateString() : "TBD"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Truck className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Delivery Type</p>
                          <p className="font-semibold capitalize">{order.delivery_type}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shipment Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipment Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Sender */}
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Sender Information
                      </h3>
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="text-muted-foreground">Name:</span> {order.sender_name}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Address:</span> {order.sender_address}
                        </p>
                      </div>
                    </div>

                    {/* Recipient */}
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Home className="h-4 w-4" />
                        Recipient Information
                      </h3>
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="text-muted-foreground">Name:</span> {order.recipient_name}
                        </p>
                        <p>
                          <span className="text-muted-foreground">Address:</span> {order.recipient_address}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t">
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <p>
                        <span className="text-muted-foreground">Package Weight:</span>{" "}
                        <span className="font-medium">{order.package_weight}</span>
                      </p>
                      <p>
                        <span className="text-muted-foreground">Description:</span>{" "}
                        <span className="font-medium">{order.package_description}</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tracking History */}
              <Card>
                <CardHeader>
                  <CardTitle>Tracking History</CardTitle>
                </CardHeader>
                <CardContent>
                  {history.length > 0 ? (
                    <div className="space-y-4">
                      {history.map((item, index) => (
                        <div key={index} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            {getStatusIcon(item.status)}
                            {index < history.length - 1 && <div className="w-0.5 h-full bg-border mt-2" />}
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold capitalize">{item.status.replace("-", " ")}</p>
                              <span className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleString()}</span>
                            </div>
                            {item.location && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {item.location}
                              </p>
                            )}
                            {item.description && <p className="text-sm mt-1">{item.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No tracking history available yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
