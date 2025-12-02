// app/[locale]/pricing/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicNavbar } from '@/components/public-navbar';
import { PublicFooter } from '@/components/public-footer';

interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  popular?: boolean;
}

export default function PricingPage() {
  const t = useTranslations('pricing');
  const { isAuthenticated } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string>('basic');
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize pricing plans
  useEffect(() => {
    // In a real application, this would come from an API or configuration
    const pricingPlans: PricingPlan[] = [
      {
        id: 'basic',
        name: t('basic.name'),
        description: t('basic.description'),
        price: 0,
        features: [
          t('basic.features.0'),
          t('basic.features.1'),
          t('basic.features.2'),
        ]
      },
      {
        id: 'standard',
        name: t('standard.name'),
        description: t('standard.description'),
        price: 29.99,
        features: [
          t('standard.features.0'),
          t('standard.features.1'),
          t('standard.features.2'),
          t('standard.features.3'),
        ],
        popular: true
      },
      {
        id: 'premium',
        name: t('premium.name'),
        description: t('premium.description'),
        price: 59.99,
        features: [
          t('premium.features.0'),
          t('premium.features.1'),
          t('premium.features.2'),
          t('premium.features.3'),
          t('premium.features.4'),
        ]
      }
    ];
    
    setPlans(pricingPlans);
    setLoading(false);
  }, [t]);

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handleCheckout = () => {
    // In a real application, this would redirect to a checkout page
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    
    // Navigate to checkout with selected plan
    window.location.href = `/checkout?plan=${selectedPlan}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicNavbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">{t('loading')}</p>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {t('title')}
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t('subtitle')}
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card 
                key={plan.id} 
                className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl ${
                  plan.popular ? 'ring-2 ring-blue-500 scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-blue-500 text-white px-4 py-1 text-sm font-medium">
                    {t('popular')}
                  </div>
                )}
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {plan.name}
                  </CardTitle>
                  <p className="text-gray-600 mt-2">
                    {plan.description}
                  </p>
                  <div className="mt-6">
                    <span className="text-4xl font-extrabold text-gray-900">
                      ${plan.price}
                    </span>
                    <span className="text-gray-600">/month</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <svg 
                          className="h-5 w-5 text-green-500 mr-3" 
                          fill="none" 
                          viewBox="0 0 24 24" 
                          stroke="currentColor"
                        >
                          <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M5 13l4 4L19 7" 
                          />
                        </svg>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button
                    onClick={() => handlePlanSelect(plan.id)}
                    className={`w-full mb-4 ${
                      selectedPlan === plan.id 
                        ? 'bg-blue-600 hover:bg-blue-700' 
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                    }`}
                    variant={selectedPlan === plan.id ? 'default' : 'outline'}
                  >
                    {selectedPlan === plan.id ? t('selected') : t('select')}
                  </Button>

                  <Button
                    onClick={handleCheckout}
                    className="w-full"
                    disabled={selectedPlan !== plan.id}
                  >
                    {t('getStarted')}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="mt-20 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              {t('faq.title')}
            </h2>
            <div className="space-y-6">
              {[
                { q: t('faq.q1.question'), a: t('faq.q1.answer') },
                { q: t('faq.q2.question'), a: t('faq.q2.answer') },
                { q: t('faq.q3.question'), a: t('faq.q3.answer') },
              ].map((item, index) => (
                <div key={index} className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-medium text-gray-600 mb-2">
                    {item.q}
                  </h3>
                  <p className="text-gray-600">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      
      <PublicFooter />
    </div>
  );
}