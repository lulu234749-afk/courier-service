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
  const t = useTranslations("Navbar");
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
            {t("support")}
          </h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                  <Mail className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Email Support</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-2">Send us an email and we'll respond within 24 hours</p>
                <p className="text-primary font-medium">support@jingoexpress.com</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                  <Phone className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Phone Support</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-2">Call us during business hours</p>
                <p className="text-primary font-medium">+1 (800) 123-4567</p>
                <p className="text-sm text-gray-500 mt-2">Mon-Fri: 8AM-6PM EST</p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                  <MessageCircle className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Live Chat</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-2">Chat with our support team in real-time</p>
                <Button className="mt-2">Start Chat</Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Contact Us</h2>
              
              {sent ? (
                <div className="p-6 bg-green-50 rounded-md">
                  <h4 className="font-semibold text-green-800">Message Sent Successfully!</h4>
                  <p className="text-sm text-green-600 mt-2">
                    Thank you for contacting us. Our support team will get back to you shortly.
                  </p>
                  <Button 
                    onClick={() => setSent(false)}
                    className="mt-4"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      required
                    />
                  </div>
                  
                  <div>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your Email"
                      required
                    />
                  </div>
                  
                  <div>
                    <Input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Subject"
                      required
                    />
                  </div>
                  
                  <div>
                    <Textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Your Message"
                      required
                      rows={5}
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    disabled={sending}
                    className="w-full"
                  >
                    {sending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              )}
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Frequently Asked Questions</h2>
              <div className="space-y-4">
                <div className="border-l-4 border-primary pl-4 py-1">
                  <h3 className="font-medium text-gray-800">How do I track my package?</h3>
                  <p className="text-gray-600 text-sm mt-1">Use the tracking number provided in your confirmation email.</p>
                </div>
                
                <div className="border-l-4 border-primary pl-4 py-1">
                  <h3 className="font-medium text-gray-800">What are your business hours?</h3>
                  <p className="text-gray-600 text-sm mt-1">We operate Monday through Friday from 8 AM to 6 PM EST.</p>
                </div>
                
                <div className="border-l-4 border-primary pl-4 py-1">
                  <h3 className="font-medium text-gray-800">Do you ship internationally?</h3>
                  <p className="text-gray-600 text-sm mt-1">Yes, we offer international shipping to many countries.</p>
                </div>
                
                <div className="border-l-4 border-primary pl-4 py-1">
                  <h3 className="font-medium text-gray-800">What if my package is damaged?</h3>
                  <p className="text-gray-600 text-sm mt-1">Contact us immediately with photos of the damage for assistance.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <PublicFooter />
    </div>
  );
}