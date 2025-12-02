"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DollarSign, Settings, Save } from "lucide-react";
import { toast } from "sonner";

interface PricingSettings {
  price_standard: string;
  price_express: string;
  price_overnight: string;
  tax_rate: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<PricingSettings>({
    price_standard: "10.00",
    price_express: "25.00",
    price_overnight: "50.00",
    tax_rate: "0.00",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchSettings = async () => {
      try {
        const response = await fetch("/api/settings");
        if (!mounted) return;
        if (response.ok) {
          const data = await response.json();
          if (mounted && data?.settings) {
            setSettings(data.settings);
          }
        } else {
          // non-OK response
           
          console.error("Failed to fetch settings: non-OK response", response.status);
        }
      } catch (err) {
        // ensure the caught error is used (fixes no-unused-vars)
         
        console.error("Failed to fetch settings:", err);
      }
    };

    fetchSettings();

    return () => {
      mounted = false;
    };
  }, []);

  const handleInputChange = (key: keyof PricingSettings, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });

      if (response.ok) {
        toast.success("Settings saved successfully");
      } else {
        toast.error("Failed to save settings");
      }
    } catch (err) {
      // use the caught error so ESLint doesn't flag it and still get useful logging
       
      console.error("Failed to save settings:", err);
      toast.error("Failed to save settings");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Configure pricing and system settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Delivery Pricing
          </CardTitle>
          <CardDescription>Set the base prices for different delivery types</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="price_standard">Standard Delivery ($)</Label>
              <Input
                id="price_standard"
                type="number"
                step="0.01"
                value={settings.price_standard}
                onChange={(e) => handleInputChange("price_standard", e.target.value)}
                placeholder="10.00"
              />
              <p className="text-xs text-muted-foreground">3-5 business days</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="price_express">Express Delivery ($)</Label>
              <Input
                id="price_express"
                type="number"
                step="0.01"
                value={settings.price_express}
                onChange={(e) => handleInputChange("price_express", e.target.value)}
                placeholder="25.00"
              />
              <p className="text-xs text-muted-foreground">1-2 business days</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="price_overnight">Overnight Delivery ($)</Label>
              <Input
                id="price_overnight"
                type="number"
                step="0.01"
                value={settings.price_overnight}
                onChange={(e) => handleInputChange("price_overnight", e.target.value)}
                placeholder="50.00"
              />
              <p className="text-xs text-muted-foreground">Next business day</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Tax Configuration
          </CardTitle>
          <CardDescription>Set the tax rate applied to orders</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs space-y-2">
            <Label htmlFor="tax_rate">Tax Rate (%)</Label>
            <Input
              id="tax_rate"
              type="number"
              step="0.01"
              value={settings.tax_rate}
              onChange={(e) => handleInputChange("tax_rate", e.target.value)}
              placeholder="0.00"
            />
            <p className="text-xs text-muted-foreground">Enter as percentage (e.g., 8.5 for 8.5%)</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isLoading} size="lg">
          <Save className="mr-2 h-4 w-4" />
          {isLoading ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}
