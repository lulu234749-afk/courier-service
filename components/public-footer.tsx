"use client";

import Link from "next/link";
import { MapPin, Phone, Mail, Facebook, Twitter, Linkedin, Instagram, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

export function PublicFooter() {
  const t = useTranslations("Footer");
  
  // Get current locale safely
  const params = useParams() as { locale?: string };
  const locale = params?.locale || "en";

  // Get translations for Navbar namespace separately
  const tNavbar = useTranslations("Navbar");

  return (
    <footer className="bg-[#1F1F2E] text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-primary text-xl font-bold mb-4">{t("about")}</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                <p>123 Street, New York, USA</p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary flex-shrink-0" />
                <p>+012 345 67890</p>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary flex-shrink-0" />
                <p>jingoexpressdelivery@gmail.com</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Link
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/20 rounded-full flex items-center justify-center hover:bg-primary hover:border-primary transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-4 w-4" />
              </Link>
              <Link
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/20 rounded-full flex items-center justify-center hover:bg-primary hover:border-primary transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </Link>
              <Link
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/20 rounded-full flex items-center justify-center hover:bg-primary hover:border-primary transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-4 w-4" />
              </Link>
              <Link
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/20 rounded-full flex items-center justify-center hover:bg-primary hover:border-primary transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-primary text-xl font-bold mb-4">{t("quickLinks")}</h3>
            <div className="space-y-2">
              <Link 
                href={`/${locale}`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {tNavbar("home")}
              </Link>
              <Link 
                href={`/${locale}/about`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {tNavbar("about")}
              </Link>
              <Link 
                href={`/${locale}/services`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {tNavbar("services")}
              </Link>
              <Link 
                href={`/${locale}/pricing`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {tNavbar("pricing")}
              </Link>
              <Link 
                href={`/${locale}/contact`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {tNavbar("contact")}
              </Link>
            </div>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="text-primary text-xl font-bold mb-4">Legal</h3>
            <div className="space-y-2">
              <Link 
                href={`/${locale}/privacy`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {t("privacyPolicy")}
              </Link>
              <Link 
                href={`/${locale}/terms`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {t("termsOfService")}
              </Link>
              <Link 
                href={`/${locale}/faq`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {tNavbar("faq")}
              </Link>
              <Link 
                href={`/${locale}/support`} 
                className="flex items-center gap-2 hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                <ChevronRight className="h-4 w-4" />
                {tNavbar("support")}
              </Link>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-primary text-xl font-bold mb-4">Newsletter</h3>
            <p className="mb-4 text-sm leading-relaxed">
              Subscribe to our newsletter to get the latest updates on our services and special offers.
            </p>
            <div className="flex flex-col gap-2">
              <Input
                type="email"
                placeholder="Your Email Address"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
              />
              <Button className="bg-primary hover:bg-primary/90 px-6">Sign Up</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p>
              © 2023{" "}
              <Link href={`/${locale}`} className="text-primary hover:underline" prefetch={false}>
                JINGO EXPRESS DELIVERY
              </Link>
              . {t("allRightsReserved")}
            </p>
            <div className="flex gap-6">
              <Link 
                href={`/${locale}/privacy`} 
                className="hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                {t("privacyPolicy")}
              </Link>
              <Link 
                href={`/${locale}/terms`} 
                className="hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                {t("termsOfService")}
              </Link>
              <Link 
                href={`/${locale}/faq`} 
                className="hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                {tNavbar("faq")}
              </Link>
              <Link 
                href={`/${locale}/contact`} 
                className="hover:text-primary transition-colors text-sm"
                prefetch={false}
              >
                {tNavbar("contact")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}