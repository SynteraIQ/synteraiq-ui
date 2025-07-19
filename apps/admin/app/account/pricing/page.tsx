'use client';

import React, { useState } from 'react';
import { AccountService } from '../../../lib/account-service';
import { Star, Check, ExternalLink, Server, Cloud, Zap, Bot, Calculator, Activity, MessageSquare, HardDrive, Upload, Eye, Users } from 'lucide-react';

export default function PricingPage() {
  const [selectedModel, setSelectedModel] = useState('platform');
  const accountService = AccountService.getInstance();
  const pricingModels = accountService.getPricingModels();

  const handleContactSales = () => {
    window.open('https://synteraiq.com/contact', '_blank');
  };

  const handleGetStarted = (plan: string) => {
    // Navigate to signup or upgrade flow
    alert(`Starting ${plan} plan selection...`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
      
        {/* Pricing Model Selector */}
        <div className="mb-6">
          <div className="bg-white rounded-lg p-1 shadow-sm border">
            {Object.entries(pricingModels).map(([key, model]) => (
              <button
                key={key}
                onClick={() => setSelectedModel(key)}
                className={`px-6 py-3 rounded-md text-sm font-medium transition-colors ${
                  selectedModel === key
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {model.name}
              </button>
            ))}
          </div>
        </div>

        
        {/* Platform Pricing */}
        {selectedModel === 'platform' && (
          <div className="space-y-4">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PlatformPlanCard
                plan={pricingModels.platform.plans.free}
                includedAssistants={0}
                features={[
                  '14-day free trial',
                  'Basic platform features',
                  '1GB storage',
                  'Email support',
                  'Basic reporting'
                ]}
                onGetStarted={() => handleGetStarted('Free Trial')}
              />
              
              <PlatformPlanCard
                plan={pricingModels.platform.plans.professional}
                includedAssistants={5}
                additionalAssistants={pricingModels.platform.additionalAssistants}
                features={[
                  'Everything in Free',
                  '5 assistants included',
                  '10GB storage',
                  'Priority support',
                  'Advanced analytics',
                  'API access'
                ]}
                isRecommended={true}
                onGetStarted={() => handleGetStarted('Professional')}
              />
              
              <PlatformPlanCard
                plan={pricingModels.platform.plans.enterprise}
                includedAssistants={20}
                additionalAssistants={pricingModels.platform.additionalAssistants}
                features={[
                  'Everything in Professional',
                  '20 assistants included',
                  '100GB storage',
                  '24/7 support',
                  'Custom integrations',
                  'SLA guarantees',
                  'Dedicated account manager'
                ]}
                onGetStarted={() => handleGetStarted('Enterprise')}
              />
            </div>
            
            {/* Additional Assistants */}
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Additional Assistants</h3>
              <p className="text-xs text-gray-600 mb-2">
                Need more assistants beyond what's included in your plan? Add them individually.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="bg-white p-2 rounded-lg border">
                  <h4 className="font-medium text-gray-900 text-sm">Basic Assistant</h4>
                  <div className="text-lg font-bold text-gray-900">$49 <span className="text-sm font-normal text-gray-600">per assistant/month</span></div>
                </div>
                <div className="bg-white p-2 rounded-lg border">
                  <h4 className="font-medium text-gray-900 text-sm">Advanced Assistant</h4>
                  <div className="text-lg font-bold text-gray-900">$99 <span className="text-sm font-normal text-gray-600">per assistant/month</span></div>
                </div>
                <div className="bg-white p-2 rounded-lg border">
                  <h4 className="font-medium text-gray-900 text-sm">Custom Assistant</h4>
                  <div className="text-lg font-bold text-gray-900">$199 <span className="text-sm font-normal text-gray-600">per assistant/month</span></div>
                </div>
              </div>
            </div>
            
            {/* Add-on Services */}
            <div className="bg-white rounded-lg p-3 shadow-sm border">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Add-on Services</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center mr-1.5">
                      <MessageSquare className="w-2.5 h-2.5 text-blue-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">Premium Support</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$49 <span className="text-sm font-normal text-gray-600">per assistant/month</span></div>
                  <p className="text-xs text-gray-600 mb-2">Priority support with dedicated team</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 text-xs">
                    Add Service
                  </button>
                </div>
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-purple-100 rounded-full flex items-center justify-center mr-1.5">
                      <Eye className="w-2.5 h-2.5 text-purple-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">AI Vision</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$29 <span className="text-sm font-normal text-gray-600">per month</span></div>
                  <p className="text-xs text-gray-600 mb-2">Advanced AI capabilities and vision processing</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-purple-600 text-white hover:bg-purple-700 text-xs">
                    Add Service
                  </button>
                </div>
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center mr-1.5">
                      <Users className="w-2.5 h-2.5 text-green-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">Consulting Services</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$99 <span className="text-sm font-normal text-gray-600">per month</span></div>
                  <p className="text-xs text-gray-600 mb-2">Expert CapEx consulting and guidance</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-green-600 text-white hover:bg-green-700 text-xs">
                    Add Service
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* On-Premise Pricing */}
        {selectedModel === 'onpremise' && (
          <div className="space-y-4">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <OnPremisePlanCard
                plan={pricingModels.onpremise.plans.starter}
                includedAssistants={5}
                features={[
                  'Basic on-premise deployment',
                  '5 assistants included',
                  'Self-hosted infrastructure',
                  'Basic support',
                  'Standard security'
                ]}
                onGetStarted={() => handleGetStarted('Starter On-Premise')}
              />
              
              <OnPremisePlanCard
                plan={pricingModels.onpremise.plans.enterprise}
                includedAssistants={-1}
                features={[
                  'Full enterprise deployment',
                  'Unlimited assistants',
                  'Multi-site deployment',
                  'Enterprise security',
                  'Custom development',
                  'Dedicated support',
                  'SLA guarantees'
                ]}
                isRecommended={true}
                onGetStarted={() => handleGetStarted('Enterprise On-Premise')}
              />
            </div>
            
            {/* Add-on Services */}
            <div className="bg-white rounded-lg p-3 shadow-sm border">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Add-on Services</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center mr-1.5">
                      <MessageSquare className="w-2.5 h-2.5 text-blue-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">Premium Support</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$2,500</div>
                  <div className="text-xs text-gray-600 mb-1">per year</div>
                  <p className="text-xs text-gray-600 mb-2">Priority support with dedicated team</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 text-xs">
                    Add Service
                  </button>
                </div>
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-purple-100 rounded-full flex items-center justify-center mr-1.5">
                      <Eye className="w-2.5 h-2.5 text-purple-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">AI Vision</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$1,500</div>
                  <div className="text-xs text-gray-600 mb-1">per year</div>
                  <p className="text-xs text-gray-600 mb-2">Advanced AI capabilities and vision processing</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-purple-600 text-white hover:bg-purple-700 text-xs">
                    Add Service
                  </button>
                </div>
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center mr-1.5">
                      <Users className="w-2.5 h-2.5 text-green-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">Consulting Services</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$5,000</div>
                  <div className="text-xs text-gray-600 mb-1">per year</div>
                  <p className="text-xs text-gray-600 mb-2">Expert CapEx consulting and guidance</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-green-600 text-white hover:bg-green-700 text-xs">
                    Add Service
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pay-Per-Usage Pricing */}
        {selectedModel === 'perUsage' && (
          <div className="space-y-4">
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <UsageCard
                icon={<Activity className="w-5 h-5" />}
                title="AI Queries"
                price="$0.01"
                period="per query"
                description="Pay per AI query processed"
                examples={['5,000 queries = $50', '25,000 queries = $250', '100,000 queries = $1,000']}
              />
              <UsageCard
                icon={<HardDrive className="w-5 h-5" />}
                title="Storage"
                price="$0.10"
                period="per GB/month"
                description="Pay per GB of data stored"
                examples={['10GB = $1/month', '50GB = $5/month', '100GB = $10/month']}
              />
              <UsageCard
                icon={<Upload className="w-5 h-5" />}
                title="File Uploads"
                price="$0.50"
                period="per upload"
                description="Pay per file uploaded and processed"
                examples={['100 uploads = $50', '500 uploads = $250', '1,000 uploads = $500']}
              />
              <UsageCard
                icon={<Zap className="w-5 h-5" />}
                title="API Calls"
                price="$0.001"
                period="per call"
                description="Pay per API call made"
                examples={['10K calls = $10', '100K calls = $100', '1M calls = $1,000']}
              />
            </div>
            
            {/* Estimated Monthly Costs */}
            <div className="bg-gray-50 rounded-lg p-3">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Estimated Monthly Costs</h3>
              <p className="text-xs text-gray-600 mb-2">
                Based on typical usage patterns (includes $99 platform access)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="bg-white p-2 rounded-lg border">
                  <h4 className="font-medium text-gray-900 text-sm">Low Usage</h4>
                  <div className="text-lg font-bold text-gray-900">$150</div>
                  <div className="text-xs text-gray-600">~5,000 queries, 10GB storage</div>
                </div>
                <div className="bg-white p-2 rounded-lg border">
                  <h4 className="font-medium text-gray-900 text-sm">Medium Usage</h4>
                  <div className="text-lg font-bold text-gray-900">$350</div>
                  <div className="text-xs text-gray-600">~25,000 queries, 50GB storage</div>
                </div>
                <div className="bg-white p-2 rounded-lg border">
                  <h4 className="font-medium text-gray-900 text-sm">High Usage</h4>
                  <div className="text-lg font-bold text-gray-900">$750</div>
                  <div className="text-xs text-gray-600">~100,000 queries, 100GB storage</div>
                </div>
              </div>
            </div>
            
            {/* Add-on Services */}
            <div className="bg-white rounded-lg p-3 shadow-sm border">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Add-on Services</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center mr-1.5">
                      <MessageSquare className="w-2.5 h-2.5 text-blue-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">Premium Support</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$49</div>
                  <div className="text-xs text-gray-600 mb-1">per month</div>
                  <p className="text-xs text-gray-600 mb-2">Priority support with dedicated team</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 text-xs">
                    Add Service
                  </button>
                </div>
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-purple-100 rounded-full flex items-center justify-center mr-1.5">
                      <Eye className="w-2.5 h-2.5 text-purple-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">AI Vision</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$29</div>
                  <div className="text-xs text-gray-600 mb-1">per month</div>
                  <p className="text-xs text-gray-600 mb-2">Advanced AI capabilities and vision processing</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-purple-600 text-white hover:bg-purple-700 text-xs">
                    Add Service
                  </button>
                </div>
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center mr-1.5">
                      <Users className="w-2.5 h-2.5 text-green-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">Consulting Services</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$99</div>
                  <div className="text-xs text-gray-600 mb-1">per month</div>
                  <p className="text-xs text-gray-600 mb-2">Expert CapEx consulting and guidance</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-green-600 text-white hover:bg-green-700 text-xs">
                    Add Service
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Per-Assistant Pricing */}
        {selectedModel === 'perAssistant' && (
          <div className="space-y-4">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <AssistantPlanCard
                plan={pricingModels.perAssistant.plans.basic}
                platformCost={pricingModels.perAssistant.platformCost.price}
                totalCost={pricingModels.perAssistant.totalCost.basic}
                features={[
                  'Standard AI capabilities',
                  'Basic CapEx analysis',
                  'Standard response time',
                  'Email support',
                  'Basic reporting'
                ]}
                onGetStarted={() => handleGetStarted('Basic Assistant')}
              />
              
              <AssistantPlanCard
                plan={pricingModels.perAssistant.plans.advanced}
                platformCost={pricingModels.perAssistant.platformCost.price}
                totalCost={pricingModels.perAssistant.totalCost.advanced}
                features={[
                  'Advanced AI capabilities',
                  'Enhanced CapEx analysis',
                  'Faster response time',
                  'Priority support',
                  'Advanced analytics',
                  'Custom workflows'
                ]}
                isRecommended={true}
                onGetStarted={() => handleGetStarted('Advanced Assistant')}
              />
              
              <AssistantPlanCard
                plan={pricingModels.perAssistant.plans.custom}
                platformCost={pricingModels.perAssistant.platformCost.price}
                totalCost={pricingModels.perAssistant.totalCost.custom}
                features={[
                  'Custom AI capabilities',
                  'Specialized CapEx analysis',
                  'Fastest response time',
                  '24/7 support',
                  'Custom integrations',
                  'Dedicated account manager'
                ]}
                onGetStarted={() => handleGetStarted('Custom Assistant')}
              />
            </div>
            
            {/* Add-on Services */}
            <div className="bg-white rounded-lg p-3 shadow-sm border">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Add-on Services</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center mr-1.5">
                      <MessageSquare className="w-2.5 h-2.5 text-blue-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">Premium Support</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$49</div>
                  <div className="text-xs text-gray-600 mb-1">per month</div>
                  <p className="text-xs text-gray-600 mb-2">Priority support with dedicated team</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 text-xs">
                    Add Service
                  </button>
                </div>
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-purple-100 rounded-full flex items-center justify-center mr-1.5">
                      <Eye className="w-2.5 h-2.5 text-purple-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">AI Vision</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$29</div>
                  <div className="text-xs text-gray-600 mb-1">per month</div>
                  <p className="text-xs text-gray-600 mb-2">Advanced AI capabilities and vision processing</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-purple-600 text-white hover:bg-purple-700 text-xs">
                    Add Service
                  </button>
                </div>
                <div className="border rounded-md p-2">
                  <div className="flex items-center mb-1">
                    <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center mr-1.5">
                      <Users className="w-2.5 h-2.5 text-green-600" />
                    </div>
                    <h4 className="font-medium text-gray-900 text-xs">Consulting Services</h4>
                  </div>
                  <div className="text-lg font-bold text-gray-900 mb-0.5">$99</div>
                  <div className="text-xs text-gray-600 mb-1">per month</div>
                  <p className="text-xs text-gray-600 mb-2">Expert CapEx consulting and guidance</p>
                  <button className="w-full py-1 px-2 rounded font-medium transition-colors bg-green-600 text-white hover:bg-green-700 text-xs">
                    Add Service
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contact Sales */}
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-center mt-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Need a Custom Solution?</h3>
          <p className="text-xs text-gray-600 mb-2">
            Our sales team can help you design a custom pricing plan that fits your specific requirements.
          </p>
          <button
            onClick={handleContactSales}
            className="px-3 py-1.5 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition-colors text-xs"
          >
            Contact Sales
          </button>
        </div>
      </div>
    </div>
  );
}

// Component for Platform Plans
function PlatformPlanCard({ plan, features, isRecommended, onGetStarted, includedAssistants, additionalAssistants }: any) {
  return (
    <div className={`bg-white rounded-lg shadow-lg border-2 p-6 relative ${
      isRecommended ? 'border-blue-500' : 'border-gray-200'
    }`}>
      {isRecommended && (
        <div className="absolute top-4 right-4">
          <Star className="w-5 h-5 text-yellow-500" />
        </div>
      )}
      
      <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
      <div className="mb-4">
        <span className="text-3xl font-bold text-gray-900">${plan.price}</span>
        <span className="text-gray-600">/{plan.period}</span>
      </div>
      
      {includedAssistants !== undefined && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <div className="text-sm font-medium text-blue-900">
            {includedAssistants === -1 ? 'Unlimited' : includedAssistants} Assistant{includedAssistants !== 1 ? 's' : ''} Included
          </div>
          <div className="text-xs text-blue-700">
            {includedAssistants === -1 ? 'No limits on assistants' : `Add more for $49-199 each`}
          </div>
        </div>
      )}
      
      <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
      
      <ul className="space-y-2 mb-6">
        {features.map((feature: string, index: number) => (
          <li key={index} className="flex items-start">
            <Check className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
            <span className="text-sm text-gray-700">{feature}</span>
          </li>
        ))}
      </ul>
      
      <button
        onClick={onGetStarted}
        className="w-full py-2 px-4 rounded-lg font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700"
      >
        Get Started
      </button>
    </div>
  );
}

// Component for On-Premise Plans
function OnPremisePlanCard({ plan, features, onGetStarted, includedAssistants, isRecommended }: any) {
  return (
    <div className={`bg-white rounded-lg shadow-lg border-2 p-6 relative ${
      isRecommended ? 'border-green-500' : 'border-gray-200'
    }`}>
      {isRecommended && (
        <div className="absolute top-4 right-4">
          <Star className="w-5 h-5 text-yellow-500" />
        </div>
      )}
      
      <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
      <div className="mb-4">
        <span className="text-3xl font-bold text-gray-900">${plan.price.toLocaleString()}</span>
        <span className="text-gray-600"> {plan.period}</span>
      </div>
      
      {includedAssistants !== undefined && (
        <div className="mb-4 p-3 bg-green-50 rounded-lg">
          <div className="text-sm font-medium text-green-900">
            {includedAssistants === -1 ? 'Unlimited' : includedAssistants} Assistant{includedAssistants !== 1 ? 's' : ''} Included
          </div>
          <div className="text-xs text-green-700">
            {includedAssistants === -1 ? 'No limits on assistants' : `Add more for $1,000-5,000 each`}
          </div>
        </div>
      )}
      
      <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
      
      <ul className="space-y-2 mb-6">
        {features.map((feature: string, index: number) => (
          <li key={index} className="flex items-start">
            <Check className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
            <span className="text-sm text-gray-700">{feature}</span>
          </li>
        ))}
      </ul>
      
      <button
        onClick={onGetStarted}
        className="w-full py-2 px-4 rounded-lg font-medium transition-colors bg-green-600 text-white hover:bg-green-700"
      >
        Contact Sales
      </button>
    </div>
  );
}

// Component for Usage Cards
function UsageCard({ icon, title, price, period, description, examples }: any) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <div className="mb-2">
        <span className="text-2xl font-bold text-gray-900">{price}</span>
        <span className="text-gray-600"> {period}</span>
      </div>
      <p className="text-sm text-gray-600 mb-4">{description}</p>
      <div className="text-xs text-gray-500">
        <p className="font-medium mb-1">Examples:</p>
        {examples.map((example: string, index: number) => (
          <p key={index}>{example}</p>
        ))}
      </div>
    </div>
  );
}

// Component for Assistant Plans
function AssistantPlanCard({ plan, features, isRecommended, onGetStarted, platformCost, totalCost }: any) {
  return (
    <div className={`bg-white rounded-lg shadow-lg border-2 p-6 relative ${
      isRecommended ? 'border-purple-500' : 'border-gray-200'
    }`}>
      {isRecommended && (
        <div className="absolute top-4 right-4">
          <Star className="w-5 h-5 text-yellow-500" />
        </div>
      )}
      
      <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
      
      {/* Cost Breakdown */}
      <div className="mb-4 space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Platform Access:</span>
          <span className="text-gray-900">${platformCost}/month</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Assistant Fee:</span>
          <span className="text-gray-900">${plan.price}/{plan.period}</span>
        </div>
        <div className="border-t pt-2 flex justify-between items-center">
          <span className="font-semibold text-gray-900">Total Monthly:</span>
          <span className="text-2xl font-bold text-purple-600">${totalCost}</span>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
      
      <ul className="space-y-2 mb-6">
        {features.map((feature: string, index: number) => (
          <li key={index} className="flex items-start">
            <Check className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
            <span className="text-sm text-gray-700">{feature}</span>
          </li>
        ))}
      </ul>
      
      <button
        onClick={onGetStarted}
        className="w-full py-2 px-4 rounded-lg font-medium transition-colors bg-purple-600 text-white hover:bg-purple-700"
      >
        Get Started
      </button>
    </div>
  );
} 