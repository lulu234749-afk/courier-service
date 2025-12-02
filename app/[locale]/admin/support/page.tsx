"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone, MessageCircle } from "lucide-react";

export default function SupportPage() {
  const t = useTranslations("contact");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    
    try {
      // In a real application, this would be an actual API call
      await new Promise((r) => setTimeout(r, 1000)); // simulate send success
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      console.error("Support request failed", err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      
      <main className="flex-1 container mx-auto py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
            {t("title")}
          </h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                  <Mail className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">
                  {t("contact")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-2">
                  {t("formDesc")}
                </p>
                <p className="text-primary font-medium">
                  support@jingoexpress.com
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                  <Phone className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">
                  {t("phoneLabel")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-2">
                  {t("formDesc")}
                </p>
                <p className="text-primary font-medium">
                  +1 (800) 123-4567
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  {t("hoursLabel")} Mon-Fri: 8AM-6PM EST
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                  <MessageCircle className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">
                  {t("newMessage")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  {t("formDesc")}
                </p>
                <Button className="w-full">
                  Start Chat
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {t("formTitle")}
              </h2>
              
              {sent ? (
                <div className="p-6 bg-green-50 rounded-md">
                  <h4 className="font-semibold text-green-800">
                    {t("successMsg")}
                  </h4>
                  <p className="text-sm text-green-600 mt-2">
                    {t("formDesc")}
                  </p>
                  <Button 
                    onClick={() => setSent(false)}
                    className="mt-4"
                  >
                    {t("sendAnother")}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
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
                    <label htmlFor="subject" className="block text-sm font-medium mb-1">
                      {t("subject")}
                    </label>
                    <Input
                      id="subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="How can we help?"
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
                    <Button 
                      type="submit" 
                      disabled={sending}
                      className="px-6"
                    >
                      {sending ? t("sending") : t("send")}
                    </Button>
                    
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => {
                        setName("");
                        setEmail("");
                        setSubject("");
                        setMessage("");
                      }}
                    >
                      {t("clear")}
                    </Button>
                  </div>
                </form>
              )}
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {t("officeTitle")}
              </h2>
              <p className="text-gray-600 mb-4 whitespace-pre-line">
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
                    href="mailto:info@example.com"
                    className="text-primary hover:underline"
                  >
                    info@example.com
                  </a>
                </div>
                <div>
                  <strong>{t("hoursLabel")}</strong>
                  <div className="text-muted-foreground">Mon – Fri: 9:00 — 18:00</div>
                </div>
              </div>
              
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-2">
                  {t("getStartedTitle")}
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  {t("getStartedDesc")}
                </p>
                <Button>
                  {t("trackButton")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <PublicFooter />
    </div>
  );
}