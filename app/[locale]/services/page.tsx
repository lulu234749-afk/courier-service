// app/[locale]/services/page.tsx
"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Card, CardContent } from "@/components/ui/card";
import { Plane, Ship, Truck, Package, Globe, Car } from "lucide-react";

interface Service {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

export default function ServicesPage() {
  const t = useTranslations(); // use all needed namespaces

  const services: Service[] = [
    { icon: Plane, title: t("services.airFreight"), desc: t("services.airFreightDesc") },
    { icon: Ship, title: t("services.oceanFreight"), desc: t("services.oceanFreightDesc") },
    { icon: Truck, title: t("services.landTransport"), desc: t("services.landTransportDesc") },
    { icon: Package, title: t("services.cargoStorage"), desc: t("services.cargoStorageDesc") },
    { icon: Globe, title: t("services.expressDelivery"), desc: t("services.expressDeliveryDesc") },
    { icon: Car, title: t("services.customsSupport"), desc: t("services.customsSupportDesc") },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      
      <main className="flex-1 px-6 py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h6 className="text-primary text-sm font-bold uppercase mb-2">{t("services.title")}</h6>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Best Logistic Services</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t("services.description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                    <p className="text-gray-600 mb-4">{service.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
      
      <PublicFooter />
    </div>
  );
}