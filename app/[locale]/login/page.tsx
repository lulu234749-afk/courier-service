"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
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
import { Package, Loader2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const t = useTranslations("auth.login");
  const params = useParams() as { locale?: string };
  const locale = params?.locale || "en";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Client-side validation
      if (!email.trim()) {
        setError(t("emailRequired") || "Email is required");
        setIsLoading(false);
        return;
      }

      if (!password.trim()) {
        setError(t("passwordRequired") || "Password is required");
        setIsLoading(false);
        return;
      }

      const success = await login(email.trim().toLowerCase(), password);
      if (!success) {
        setError(t("invalidCredentials") || "Invalid email or password");
        setIsLoading(false);
        return;
      }
      // Successful login handled by auth context redirect
    } catch (err) {
      console.error("Login error:", err);
      setError(t("genericError") || "Something went wrong. Please try again.");
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero section */}
      <section className="py-20 bg-gradient-to-br from-[#1F1F2E] via-[#2a2a3e] to-[#1F1F2E] text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-primary text-sm font-bold uppercase mb-4">
            {t("kicker")}
          </h1>
          <h2 className="text-4xl lg:text-6xl font-extrabold mb-4">
            {t("title")}
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-gray-300">
            {t("subtitle")}
          </p>
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-center">
            <Card className="w-full max-w-md bg-white p-8 shadow-2xl rounded-xl">
              <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4">
                  <Package className="h-7 w-7 text-primary" />
                </div>
                <CardTitle className="text-3xl font-extrabold text-gray-900">
                  {t("signIn")}
                </CardTitle>
                <CardDescription>
                  {t("description")}
                </CardDescription>
              </CardHeader>
              
              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-6">
                  {error && (
                    <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm font-medium border border-red-200">
                      {error}
                    </div>
                  )}
                  
                  <div>
                    <Label htmlFor="email">
                      {t("email")}
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={t("emailPlaceholder")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                      autoComplete="username"
                    />
                  </div>

                  <div>
                    <Label htmlFor="password">
                      {t("password")}
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder={t("passwordPlaceholder")}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={isLoading}
                        autoComplete="current-password"
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={togglePasswordVisibility}
                        disabled={isLoading}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700 focus:outline-none disabled:opacity-50"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                      />
                      <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                        {t("rememberMe")}
                      </label>
                    </div>
                    <div className="text-sm">
                      <Link 
                        href={`/${locale}/forgot-password`}
                        className="font-medium text-primary hover:text-primary/80 hover:underline transition-colors"
                      >
                        {t("forgotPassword")}
                      </Link>
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="flex flex-col space-y-4 pt-6">
                  <Button 
                    type="submit" 
                    className="w-full bg-primary hover:bg-primary/90 transition-colors duration-200 rounded-lg shadow-md flex items-center justify-center" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t("loading")}
                      </>
                    ) : (
                      t("signIn")
                    )}
                  </Button>

                  <p className="text-center text-sm text-gray-500">
                    {t("noAccount")}{" "}
                    <Link 
                      href={`/${locale}/signup`}
                      className="font-medium text-primary hover:text-primary/80 hover:underline transition-colors"
                    >
                      {t("signUpNow")}
                    </Link>
                  </p>
                  
                  <div className="relative my-4 w-full">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">
                        Or continue with
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="flex items-center justify-center"
                      type="button"
                      onClick={() => alert('Google login not implemented')}
                    >
                      <span>Google</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex items-center justify-center"
                      type="button"
                      onClick={() => alert('Facebook login not implemented')}
                    >
                      <span>Facebook</span>
                    </Button>
                  </div>
                </CardFooter>
              </form>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}