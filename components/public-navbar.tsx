"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import {
  Menu,
  X,
  Truck,
  Phone,
  Mail,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSelector } from "@/components/language-selector";

// Define the valid route types for our application
type ValidRoute = 
  | `/${string}`
  | `/${string}/${string}`
  | `/${string}/${string}/${string}`;

export function PublicNavbar() {
  const [isOpen, setIsOpen] = useState(false);

  // ✅ Get current locale safely
  const params = useParams() as { locale?: string };
  const locale = params?.locale || "en";

  // ✅ Translations for Navbar namespace
  const t = useTranslations("Navbar");

  // ✅ Centralized links (localized) - Updated to include new pages
  const links: Array<{ href: ValidRoute; label: string }> = [
    { href: `/${locale}` as ValidRoute, label: t("home") },
    { href: `/${locale}/about` as ValidRoute, label: t("about") },
    { href: `/${locale}/services` as ValidRoute, label: t("services") },
    { href: `/${locale}/pricing` as ValidRoute, label: t("pricing") },
    { href: `/${locale}/track` as ValidRoute, label: t("track") },
    { href: `/${locale}/contact` as ValidRoute, label: t("contact") },
  ];

  return (
    <>
      {/* === Topbar === */}
      <div className="bg-[#1F1F2E] text-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row justify-between items-center py-2 text-sm">
            <div className="flex items-center gap-4 mb-2 lg:mb-0">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>+012 345 6789</span>
              </div>
              <span className="hidden sm:inline">|</span>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>jingoexpressdelivery@gmail.com</span>
              </div>
            </div>

            {/* Social Links + Language Selector */}
            <div className="flex items-center gap-3">
              <LanguageSelector />
              <span className="text-muted-foreground">|</span>
              <Link href="#" aria-label="Facebook" className="hover:text-primary transition-colors">
                <Facebook className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="Twitter" className="hover:text-primary transition-colors">
                <Twitter className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="LinkedIn" className="hover:text-primary transition-colors">
                <Linkedin className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="Instagram" className="hover:text-primary transition-colors">
                <Instagram className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="YouTube" className="hover:text-primary transition-colors">
                <Youtube className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* === Main Navbar === */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            {/* Logo */}
            <Link href={`/${locale}`} className="flex items-center gap-2">
              <Truck className="h-8 w-8 text-primary" />
              <h1 className="text-2xl lg:text-3xl font-bold text-primary uppercase">Jingo Express</h1>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-8">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-foreground hover:text-primary font-medium transition-colors"
                  prefetch={false}
                >
                  {link.label}
                </Link>
              ))}
              <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href={`/${locale}/login` as ValidRoute} prefetch={false}>
                  {t("login")}
                </Link>
              </Button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden text-foreground"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isOpen && (
            <div className="lg:hidden pb-4 space-y-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block py-2 text-foreground hover:text-primary font-medium transition-colors"
                  onClick={() => setIsOpen(false)}
                  prefetch={false}
                >
                  {link.label}
                </Link>
              ))}
              <Button asChild className="w-full bg-primary hover:bg-primary/90">
                <Link href={`/${locale}/login` as ValidRoute} onClick={() => setIsOpen(false)} prefetch={false}>
                  {t("login")}
                </Link>
              </Button>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}

export default PublicNavbar;