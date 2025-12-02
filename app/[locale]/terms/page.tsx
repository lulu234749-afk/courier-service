import { useTranslations } from "next-intl";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";

export default function TermsPage() {
  const t = useTranslations("Footer");

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      
      <main className="flex-1 container mx-auto py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
            {t("termsOfService")}
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Acceptance of Terms</h2>
              <p className="text-gray-600 mb-4">
                By accessing and using our courier services, you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use our services.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Use of Services</h2>
              <p className="text-gray-600 mb-4">
                Our courier services are provided for legal purposes only. You agree not to use our services for any illegal or prohibited activities.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Shipping Terms</h2>
              <p className="text-gray-600 mb-4">
                When shipping with us, you must provide accurate information about your package and its contents. You are responsible for ensuring that the items comply with applicable laws and regulations.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Limitation of Liability</h2>
              <p className="text-gray-600 mb-4">
                Our liability is limited to the amount paid for the shipping service. We are not liable for any indirect, incidental, or consequential damages arising from the use of our services.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Package Insurance</h2>
              <p className="text-gray-600 mb-4">
                We offer optional insurance for valuable packages. The coverage and terms are outlined in our insurance policy document.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Force Majeure</h2>
              <p className="text-gray-600 mb-4">
                We shall not be liable for any delays or failures in service due to circumstances beyond our reasonable control, including but not limited to natural disasters, government actions, or other unforeseeable events.
              </p>
            </section>
            
            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Governing Law</h2>
              <p className="text-gray-600">
                These terms shall be governed by and construed in accordance with the laws of the jurisdiction where our company is registered.
              </p>
            </section>
          </div>
        </div>
      </main>
      
      <PublicFooter />
    </div>
  );
}