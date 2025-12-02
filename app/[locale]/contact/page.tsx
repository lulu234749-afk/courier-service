"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

export default function ContactPage(): JSX.Element {
  const tNavbar = useTranslations("Navbar");
  // Use the correct namespace for contact page translations
  const t = useTranslations("contact");

  const params = useParams();
  const locale = (params?.locale as string) ?? "en";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Client-side validation
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("All fields are required");
      return;
    }
    
    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setError(null);
    setSending(true);
    
    try {
      // Send message to jingoexpressdelivery@gmail.com via API
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          name, 
          email, 
          message,
          to: 'jingoexpressdelivery@gmail.com',
          subject: `New Contact Form Message from ${name}`
        }),
      });

      if (response.ok) {
        setSent(true);
        setName("");
        setEmail("");
        setMessage("");
      } else {
        const data = await response.json();
        setError(data.error || "Failed to send message. Please try again.");
      }
    } catch (err) {
      console.error("Contact send failed", err);
      setError("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleResetForm = () => {
    setName("");
    setEmail("");
    setMessage("");
    setSent(false);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />

      {/* Hero section */}
      <section className="py-20 bg-gradient-to-br from-[#1F1F2E] via-[#2a2a3e] to-[#1F1F2E] text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-primary text-sm font-bold uppercase mb-4">
            {t("title")}
          </h1>
          <h2 className="text-4xl lg:text-6xl font-bold mb-4">
            {t("title")}
          </h2>
          <p className="max-w-2xl mx-auto text-lg">
            {t("subtitle")}
          </p>
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Left: Contact form */}
            <Card className="shadow-lg">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-4">
                  {t("formTitle")}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {t("formDesc")}
                </p>

                {sent ? (
                  <div className="p-6 bg-green-50 rounded-md">
                    <h4 className="font-semibold text-green-800">
                      {t("successMsg")}
                    </h4>
                    <p className="text-sm text-green-600">
                      {t("formDesc")}
                    </p>
                    <div className="mt-4">
                      <Button onClick={handleResetForm}>
                        {t("sendAnother")}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                      <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm">
                        {error}
                      </div>
                    )}
                    
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium mb-1">
                        {t("name")}
                      </label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t("namePlaceholder")}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium mb-1">
                        {t("email")}
                      </label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t("emailPlaceholder")}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium mb-1">
                        {t("message")}
                      </label>
                      <Textarea
                        id="message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={t("messagePlaceholder")}
                        required
                        className="min-h-[120px]"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <Button type="submit" disabled={sending} className="px-6">
                        {sending ? t("sending") : t("send")}
                      </Button>

                      <Button
                        variant="ghost"
                        type="button"
                        onClick={handleResetForm}
                      >
                        {t("clear")}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>

            {/* Right: Info and image */}
            <div className="space-y-6">
              <Card className="overflow-hidden">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold mb-3">
                    {t("officeTitle")}
                  </h4>
                  <p className="text-muted-foreground mb-4 whitespace-pre-line">
                    {t("officeAddress")}
                  </p>

                  <div className="grid grid-cols-1 gap-2 text-sm">
                    <div>
                      <strong>{t("phoneLabel")}</strong>{" "}
                      <a href="tel:+1234567890" className="text-primary hover:underline">
                        +1 (234) 567-890
                      </a>
                    </div>
                    <div>
                      <strong>{t("emailLabel")}</strong>{" "}
                      <a
                        href="mailto:jingoexpressdelivery@gmail.com"
                        className="text-primary hover:underline"
                      >
                        jingoexpressdelivery@gmail.com
                      </a>
                    </div>
                    <div>
                      <strong>{t("hoursLabel")}</strong>
                      <div className="text-muted-foreground">Mon – Fri: 9:00 — 18:00</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="rounded-lg overflow-hidden shadow">
                <Image
                  src="/contact-office.jpg"
                  alt={t("officeImgAlt")}
                  width={1200}
                  height={600}
                  style={{ width: "100%", height: "auto", objectFit: "cover" }}
                  priority={false}
                />
              </div>

              <Card>
                <CardContent className="p-6">
                  <h4 className="text-lg font-semibold mb-2">
                    {t("getStartedTitle")}
                  </h4>
                  <p className="text-muted-foreground mb-4">
                    {t("getStartedDesc")}
                  </p>

                  <div className="flex gap-3">
                    <Link href={`/${locale}/login`}>
                      <Button>{tNavbar("login")}</Button>
                    </Link>
                    <Link href={`/${locale}/track`}>
                      <Button variant="outline">{t("trackButton")}</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}