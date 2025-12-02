// app/[locale]/about/page.tsx
import { useTranslations } from "next-intl";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Globe, Truck, Shield, Award } from "lucide-react";

export default function AboutPage() {
  const t = useTranslations("about"); // Correct namespace for about page content

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-white">
      <PublicNavbar />
      
      <main className="flex-1 container mx-auto py-16 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {t("title")}
            </h1>
            <div className="w-24 h-1 bg-primary mx-auto mb-6"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              {t("subtitle")}
            </p>
          </div>
          
          {/* Description Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
            <p className="text-lg text-gray-700 leading-relaxed text-center max-w-4xl mx-auto">
              {t("description")}
            </p>
          </div>
          
          {/* Mission & Vision Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-2xl border border-blue-100">
              <div className="flex items-center mb-4">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">
                  {t("mission")}
                </h3>
              </div>
              <p className="text-gray-600 leading-relaxed">
                {t("missionText") || t("mission")}
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-8 rounded-2xl border border-emerald-100">
              <div className="flex items-center mb-4">
                <div className="bg-emerald-100 p-3 rounded-full mr-4">
                  <Award className="h-6 w-6 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">
                  {t("vision")}
                </h3>
              </div>
              <p className="text-gray-600 leading-relaxed">
                {t("visionText") || t("vision")}
              </p>
            </div>
          </div>
          
          {/* Values Section */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
              {t("valuesTitle") || "Our Core Values"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">
                  {t("valueGlobal") || "Global Reach"}
                </h3>
                <p className="text-sm text-gray-600">
                  {t("valueGlobalDesc") || "Connecting businesses worldwide with reliable shipping solutions."}
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Truck className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">
                  {t("valueReliability") || "Reliability"}
                </h3>
                <p className="text-sm text-gray-600">
                  {t("valueReliabilityDesc") || "Consistent, dependable service you can count on."}
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">
                  {t("valueSecurity") || "Security"}
                </h3>
                <p className="text-sm text-gray-600">
                  {t("valueSecurityDesc") || "Ensuring your packages arrive safely and securely."}
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">
                  {t("valueExcellence") || "Excellence"}
                </h3>
                <p className="text-sm text-gray-600">
                  {t("valueExcellenceDesc") || "Committed to delivering the highest quality service."}
                </p>
              </div>
            </div>
          </div>
          
          {/* Stats Section */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white text-center">
            <h2 className="text-3xl font-bold mb-8">
              {t("statsTitle") || "Our Impact"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <div className="text-4xl font-bold mb-2">10K+</div>
                <div className="text-blue-200">
                  {t("statClients") || "Happy Clients"}
                </div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">50M+</div>
                <div className="text-blue-200">
                  {t("statShipments") || "Shipments Delivered"}
                </div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">150+</div>
                <div className="text-blue-200">
                  {t("statCountries") || "Countries Served"}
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