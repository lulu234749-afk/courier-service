"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { Package, User, MapPin, Truck, Loader2 } from "lucide-react";

export default function NewOrderPage() {
  const router = useRouter();
  const params = useParams() as { locale: string };
  const locale = params.locale || "en";
  const { user } = useAuth();
  const { toast } = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [deliveryPrices, setDeliveryPrices] = useState({
    standard: 10,
    express: 25,
    overnight: 50,
  });
  const [taxRate, setTaxRate] = useState(0);

  // ✅ Fetch pricing safely
  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const response = await fetch("/api/settings");
        if (!response.ok) {
          console.error("Failed to fetch pricing, status:", response.status);
          return;
        }

        const data = await response.json();
        setDeliveryPrices({
          standard: Number.parseFloat(data.settings?.price_standard ?? "10"),
          express: Number.parseFloat(data.settings?.price_express ?? "25"),
          overnight: Number.parseFloat(data.settings?.price_overnight ?? "50"),
        });
        setTaxRate(Number.parseFloat(data.settings?.tax_rate ?? "0"));
      } catch (err) {
        console.error("Failed to fetch pricing:", err);
      }
    };

    fetchPricing();
  }, []);

  // ✅ Form state
  const [formData, setFormData] = useState({
    senderName: "",
    senderAddress: "",
    senderPhone: "",
    recipientName: "",
    recipientAddress: "",
    recipientPhone: "",
    packageWeight: "",
    packageDescription: "",
    deliveryType: "standard" as "standard" | "express" | "overnight",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleDeliveryTypeChange = (
    value: "standard" | "express" | "overnight"
  ) => {
    setFormData((prev) => ({
      ...prev,
      deliveryType: value,
    }));
  };

  // ✅ Calculate total safely
  const baseAmount = deliveryPrices[formData.deliveryType] || 0;
  const taxAmount = baseAmount * (taxRate / 100);
  const totalAmount = baseAmount + taxAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // ✅ Validate required fields
      if (
        !formData.senderName.trim() ||
        !formData.senderAddress.trim() ||
        !formData.senderPhone.trim() ||
        !formData.recipientName.trim() ||
        !formData.recipientAddress.trim() ||
        !formData.recipientPhone.trim() ||
        !formData.packageWeight.trim() ||
        !formData.packageDescription.trim()
      ) {
        throw new Error("All fields are required");
      }

      // ✅ Validate package weight
      const weight = Number.parseFloat(formData.packageWeight);
      if (isNaN(weight) || weight <= 0) {
        throw new Error("Package weight must be a positive number");
      }

      // ✅ Prepare order data
      const orderData = {
        userId: user?.id,
        ...formData,
        packageWeight: weight,
        amount: totalAmount,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (!response.ok) {
        // ✅ Handle validation errors from API
        if (response.status === 400 && result.errors) {
          const errorMessages = Object.values(result.errors)
            .flat()
            .join(", ");
          throw new Error(errorMessages);
        }
        throw new Error(result.error || "Failed to create order");
      }

      // ✅ Success - redirect with locale
      router.push(
        `/${locale}/dashboard/new-order/checkout?orderId=${result.orderId}&amount=${totalAmount}`
      );
    } catch (err) {
      console.error("Create order error:", err);
      toast({
        title: "Error",
        description: err instanceof Error 
          ? err.message 
          : "Failed to create order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Place New Order</h1>
        <p className="text-muted-foreground">
          Fill in the details to create a new courier order
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sender Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Sender Information
            </CardTitle>
            <CardDescription>Enter the sender's details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="senderName">Full Name</Label>
                <Input
                  id="senderName"
                  name="senderName"
                  placeholder="John Doe"
                  value={formData.senderName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="senderPhone">Phone Number</Label>
                <Input
                  id="senderPhone"
                  name="senderPhone"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={formData.senderPhone}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="senderAddress">Address</Label>
              <Textarea
                id="senderAddress"
                name="senderAddress"
                placeholder="123 Main St, City, State, ZIP"
                value={formData.senderAddress}
                onChange={handleInputChange}
                required
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Recipient Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Recipient Information
            </CardTitle>
            <CardDescription>Enter the recipient's details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="recipientName">Full Name</Label>
                <Input
                  id="recipientName"
                  name="recipientName"
                  placeholder="Jane Smith"
                  value={formData.recipientName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipientPhone">Phone Number</Label>
                <Input
                  id="recipientPhone"
                  name="recipientPhone"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={formData.recipientPhone}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="recipientAddress">Address</Label>
              <Textarea
                id="recipientAddress"
                name="recipientAddress"
                placeholder="456 Oak Ave, City, State, ZIP"
                value={formData.recipientAddress}
                onChange={handleInputChange}
                required
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Package Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Package Details
            </CardTitle>
            <CardDescription>Provide information about the package</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="packageWeight">Weight (kg)</Label>
                <Input
                  id="packageWeight"
                  name="packageWeight"
                  type="number"
                  step="0.1"
                  placeholder="2.5"
                  value={formData.packageWeight}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryType">Delivery Type</Label>
                <Select
                  value={formData.deliveryType}
                  onValueChange={handleDeliveryTypeChange}
                >
                  <SelectTrigger id="deliveryType">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">
                      Standard (3–5 days) – ${deliveryPrices.standard.toFixed(2)}
                    </SelectItem>
                    <SelectItem value="express">
                      Express (1–2 days) – ${deliveryPrices.express.toFixed(2)}
                    </SelectItem>
                    <SelectItem value="overnight">
                      Overnight – ${deliveryPrices.overnight.toFixed(2)}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="packageDescription">Package Description</Label>
              <Textarea
                id="packageDescription"
                name="packageDescription"
                placeholder="Describe the contents of the package"
                value={formData.packageDescription}
                onChange={handleInputChange}
                required
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Total */}
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Base Amount</p>
                <p className="text-lg font-semibold">
                  ${baseAmount.toFixed(2)}
                </p>
              </div>
              {taxRate > 0 && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Tax ({taxRate}%)
                  </p>
                  <p className="text-lg font-semibold">
                    ${taxAmount.toFixed(2)}
                  </p>
                </div>
              )}
              <div className="flex items-center justify-between border-t pt-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Total Amount
                </p>
                <p className="text-3xl font-bold">
                  ${totalAmount.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Delivery Type</p>
                <p className="text-lg font-semibold capitalize">
                  {formData.deliveryType}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Buttons */}
        <div className="flex gap-4">
          <Button type="submit" size="lg" className="flex-1" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Creating Order...
              </>
            ) : (
              <>
                <Truck className="mr-2 h-5 w-5" />
                Continue to Payment
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => router.push(`/${locale}/dashboard`)}
            disabled={submitting}
          >
            Cancel
          </Button>
        </div>
      </form>

      <Toaster />
    </div>
  );
}