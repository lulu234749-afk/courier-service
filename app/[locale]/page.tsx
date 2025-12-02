"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Plane, Ship, Truck, Package, CheckCircle, Clock, Shield, Users } from "lucide-react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";

export default function HomePage() {
  const tNavbar = useTranslations("Navbar"); // <- Navbar namespace
  const t = useTranslations(); // other namespaces like hero, services, about
  const [trackingId, setTrackingId] = useState("");
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingId.trim()) {
      router.push(`/${locale}/track?id=${trackingId}`);
    }
  };

  const services = [
    { icon: Plane, title: t("services.airFreight"), desc: t("services.airFreightDesc") },
    { icon: Ship, title: t("services.oceanFreight"), desc: t("services.oceanFreightDesc") },
    { icon: Truck, title: t("services.landTransport"), desc: t("services.landTransportDesc") },
    { icon: Package, title: t("services.cargoStorage"), desc: t("services.cargoStorageDesc") },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#1F1F2E] via-[#2a2a3e] to-[#1F1F2E] text-white py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-primary text-xl font-bold uppercase mb-4">Safe & Faster</h1>
            <h2 className="text-4xl lg:text-6xl font-bold mb-8">{t("hero.title")}</h2>
            <p className="text-lg mb-8">{t("hero.subtitle")}</p>
            <form onSubmit={handleTrack} className="max-w-2xl mx-auto">
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder={t("hero.trackPlaceholder")}
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  className="h-14 px-6 text-lg bg-white text-foreground"
                />
                <Button type="submit" className="h-14 px-8 bg-primary hover:bg-primary/90 text-lg font-semibold">
                  {t("hero.trackButton")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="relative w-full h-80 rounded-lg overflow-hidden shadow-lg">
                <Image
                  src="/logistics-warehouse.png"
                  alt={String(t("about.title"))}
                  fill
                  style={{ objectFit: "cover" }}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>

              <div className="absolute -bottom-6 -right-6 bg-primary text-white p-6 rounded-lg shadow-xl">
                <h3 className="text-3xl font-bold">25+</h3>
                <p className="text-sm">Years Experience</p>
              </div>
            </div>
            <div>
              <h6 className="text-primary text-sm font-bold uppercase mb-2">{t("about.title")}</h6>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">{t("about.subtitle")}</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">{t("about.description")}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="font-medium">Best In Industry</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="font-medium">Emergency Services</span>
                </div>
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="font-medium">24/7 Customer Support</span>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="font-medium">Expert Team</span>
                </div>
              </div>
              <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href={`/${locale}/about`}>{tNavbar("about")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 lg:py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h6 className="text-primary text-sm font-bold uppercase mb-2">{t("services.title")}</h6>
            <h2 className="text-3xl lg:text-4xl font-bold">Best Logistic Services</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={service.title || index} className="text-center hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                    <p className="text-muted-foreground mb-4">{service.desc}</p>
                    <Link href={`/${locale}/services`} className="text-primary hover:underline font-medium">
                      Read More →
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 lg:py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <h3 className="text-5xl font-bold text-primary mb-2">225</h3>
              <p className="text-lg font-semibold">Skilled Experts</p>
            </div>
            <div>
              <h3 className="text-5xl font-bold text-primary mb-2">1050</h3>
              <p className="text-lg font-semibold">Happy Clients</p>
            </div>
            <div>
              <h3 className="text-5xl font-bold text-primary mb-2">2500</h3>
              <p className="text-lg font-semibold">Complete Projects</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-primary to-primary/80 rounded-lg p-8 lg:p-12 text-white text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to Ship Your Package?</h2>
            <p className="text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of satisfied customers who trust us with their logistics needs. Get started today and
              experience the difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" variant="secondary" className="text-lg">
                <Link href={`/${locale}/login`}>{tNavbar("login")}</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="text-lg border-white text-white hover:bg-white hover:text-primary bg-transparent"
              >
                <Link href={`/${locale}/contact`}>{tNavbar("contact")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
