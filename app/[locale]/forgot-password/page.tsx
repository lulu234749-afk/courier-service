"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Mail, Loader2, CheckCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const t = useTranslations("common");
  const router = useRouter();
  const params = useParams() as { locale?: string };
  const locale = params?.locale || "en";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Validate email format
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    try {
      // In a real application, this would be an API call to your backend
      // Simulate API call with timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For demo purposes, assume success
      setSuccess(true);
      
      // After 3 seconds, redirect to login
      setTimeout(() => {
        router.push(`/${locale}/login`);
      }, 3000);
    } catch (err) {
      console.error("Forgot password error:", err);
      setError("Failed to send reset instructions. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero section */}
      <section className="py-20 bg-gradient-to-br from-[#1F1F2E] via-[#2a2a3e] to-[#1F1F2E] text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-primary text-sm font-bold uppercase mb-4">
            {t("forgotPassword.kicker") || "FORGOT PASSWORD"}
          </h1>
          <h2 className="text-4xl lg:text-6xl font-bold mb-4">
            {t("forgotPassword.title") || "Reset Your Password"}
          </h2>
          <p className="max-w-2xl mx-auto text-lg">
            {t("forgotPassword.subtitle") || "Enter your email to receive reset instructions"}
          </p>
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="flex justify-center">
            <Card className="w-full max-w-md shadow-lg">
              <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl font-bold">
                  {t("forgotPassword.resetTitle") || "Password Reset"}
                </CardTitle>
                <CardDescription>
                  {t("forgotPassword.description") || "Enter your email address and we'll send you a link to reset your password"}
                </CardDescription>
              </CardHeader>
              
              {success ? (
                <CardContent className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">
                    {t("forgotPassword.successTitle") || "Check Your Email"}
                  </h3>
                  <p className="text-gray-600">
                    {t("forgotPassword.successMessage") || `We've sent password reset instructions to ${email}`}
                  </p>
                  <p className="text-sm text-gray-500 mt-4">
                    {t("forgotPassword.redirectNotice") || "Redirecting to login..."}
                  </p>
                </CardContent>
              ) : (
                <form onSubmit={handleSubmit}>
                  <CardContent>
                    {error && (
                      <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                        {error}
                      </div>
                    )}
                    
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="email">
                          {t("common.email") || "Email"}
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder={t("common.emailPlaceholder") || "you@example.com"}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={isLoading}
                          autoComplete="email"
                        />
                      </div>
                    </div>
                  </CardContent>
                  
                  <CardFooter className="flex flex-col space-y-4">
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {t("common.sending") || "Sending..."}
                        </>
                      ) : (
                        t("forgotPassword.sendReset") || "Send Reset Instructions"
                      )}
                    </Button>

                    <p className="text-center text-sm text-muted-foreground">
                      <Link 
                        href={`/${locale}/login`} 
                        className="font-medium text-primary hover:underline"
                      >
                        {t("forgotPassword.backToLogin") || "Back to Login"}
                      </Link>
                    </p>
                  </CardFooter>
                </form>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}