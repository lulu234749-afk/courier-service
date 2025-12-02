"use client";

import { useTranslations } from "next-intl";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export default function FaqPage() {
  const t = useTranslations("Navbar");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = [
    {
      question: "How do I track my shipment?",
      answer: "You can track your shipment by entering the tracking number on our tracking page or through the tracking section of our website."
    },
    {
      question: "What shipping options do you offer?",
      answer: "We offer standard, express, and overnight shipping options. Details about each service can be found on our services page."
    },
    {
      question: "How long does delivery take?",
      answer: "Delivery times vary based on the shipping option selected and destination. Standard shipping typically takes 3-7 business days, express shipping 1-3 business days, and overnight shipping delivers the next business day."
    },
    {
      question: "Do you ship internationally?",
      answer: "Yes, we offer international shipping to many countries. International shipping times and costs vary by destination."
    },
    {
      question: "What items can't I ship?",
      answer: "We cannot ship hazardous materials, perishable items, or any items prohibited by law. Please contact us if you're unsure about shipping restrictions for specific items."
    },
    {
      question: "What if my package is lost or damaged?",
      answer: "If your package is lost or damaged, please contact our customer support team immediately. We will work with you to resolve the issue according to our terms and conditions."
    },
    {
      question: "How do I cancel a shipment?",
      answer: "You can cancel a shipment before it has been picked up or processed. Once a package is in transit, cancellation is not possible, but you may be able to request a return depending on the service."
    },
    {
      question: "Do you offer package insurance?",
      answer: "Yes, we offer optional package insurance for valuable shipments. Insurance can be added during the shipping process."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      
      <main className="flex-1 container mx-auto py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
            {t("faq")}
          </h1>
          
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div 
                key={index} 
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                <button
                  className="w-full flex justify-between items-center p-6 bg-white hover:bg-gray-50 transition-colors"
                  onClick={() => toggleFaq(index)}
                  aria-expanded={openIndex === index}
                >
                  <span className="text-lg font-medium text-left text-gray-900">
                    {faq.question}
                  </span>
                  {openIndex === index ? (
                    <ChevronUp className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  )}
                </button>
                
                {openIndex === index && (
                  <div className="p-6 bg-gray-50 border-t border-gray-200">
                    <p className="text-gray-600">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
      
      <PublicFooter />
    </div>
  );
}