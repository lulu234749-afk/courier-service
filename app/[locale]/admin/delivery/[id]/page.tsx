"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SignaturePad } from "@/components/signature-pad";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";

type Order = {
  id: number;
  tracking_number: string;
  recipient_name?: string;
  recipient_phone?: string;
  recipient_address?: string;
  package_description?: string;
  package_weight?: string | number;
  status?: string;
  signature_url?: string;
  // add other fields you use elsewhere as optional...
};

export default function DeliveryConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  // prefix state with "_" to satisfy the "allowed unused vars must match /^_/" rule
  const [_saving, setSaving] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const locale = params.locale as string;

  useEffect(() => {
    let mounted = true;

    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${params.id}`);
        if (!mounted) return;
        if (response.ok) {
          const data = await response.json();
          if (!mounted) return;
          setOrder(data);
        } else {
          // If non-OK, provide a toast (server returned an error)
          toast({
            title: "Error",
            description: "Failed to load order details",
            variant: "destructive",
          });
        }
      } catch (err) {
        // log the error and show toast
         
        console.error("Error fetching order:", err);
        toast({
          title: "Error",
          description: "Failed to load order details",
          variant: "destructive",
        });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchOrder();

    return () => {
      mounted = false;
    };
  }, [params.id, toast]);

  const handleSaveSignature = async (signatureData: string) => {
    setSaving(true);
    try {
      const response = await fetch(`/api/orders/${params.id}/signature`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signatureData, deliveryNotes }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Delivery confirmed successfully",
        });
        router.push(`/${locale}/admin/orders`);
      } else {
        throw new Error("Failed to save signature");
      }
    } catch (error) {
      // log the error so it is considered "used" by ESLint and still helpful
       
      console.error("Save signature error:", error);
      toast({
        title: "Error",
        description: "Failed to confirm delivery",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  if (!order) {
    return <div className="text-center py-12">Order not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/${locale}/admin/orders`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Link>
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold">Confirm Delivery</h1>
        <p className="text-muted-foreground">
          Order #{order.id} - {order.tracking_number}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Recipient</p>
              <p className="font-semibold">{order.recipient_name}</p>
              <p className="text-sm text-muted-foreground">{order.recipient_phone}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Delivery Address</p>
              <p className="text-sm">{order.recipient_address}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Package</p>
              <p className="text-sm">{order.package_description}</p>
              <p className="text-sm text-muted-foreground">Weight: {order.package_weight}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Delivery Notes</CardTitle>
            <CardDescription>Add any notes about the delivery (optional)</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              placeholder="e.g., Left with neighbor, Delivered to front door..."
              rows={6}
            />
          </CardContent>
        </Card>
      </div>

      {!showSignaturePad ? (
        <Card>
          <CardContent className="pt-6">
            <Button onClick={() => setShowSignaturePad(true)} size="lg" className="w-full">
              Capture Recipient Signature
            </Button>
          </CardContent>
        </Card>
      ) : (
        <SignaturePad onSave={handleSaveSignature} onCancel={() => setShowSignaturePad(false)} />
      )}

      {order.status === "delivered" && order.signature_url && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Proof of Delivery
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full bg-transparent">
              <a href={`/api/orders/${order.id}/pod`} target="_blank" rel="noopener noreferrer">
                View Consignment Note
              </a>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
