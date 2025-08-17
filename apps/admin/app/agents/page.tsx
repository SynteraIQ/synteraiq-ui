"use client";

import { Button } from "@synteraiq/design-system/shadcn/button";
import { Card } from "@synteraiq/design-system/shadcn/card";
import { 
  AlertCircle, 
  MessageSquare,
  Sparkles,
  FileSignature,
  CheckCircle,
  Activity,
  Calculator,
  TrendingUp,
  Users,
  Shield,
  DollarSign,
  Briefcase
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type IQModule = {
  id: string;
  name: string;
  category: string;
  icon: any;
  gradient: string;
  description: string;
  path: string;
  licensed: boolean;
  stats?: {
    active?: number;
    completed?: number;
    saved?: string;
  };
};

export default function AgentsPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // IQ Modules organized by category
  const iqModules: IQModule[] = [
    // CapEx IQ Modules
    {
      id: 'capex-proposal',
      name: 'Proposal IQ',
      category: 'CapEx',
      icon: FileSignature,
      gradient: 'from-blue-500 to-blue-600',
      description: 'Create and manage capital expenditure proposals with AI document extraction',
      path: '/finance/capex/proposal',
      licensed: true,
      stats: { active: 12, completed: 45, saved: '₹2.5Cr' }
    },
    {
      id: 'capex-approval',
      name: 'Approval IQ',
      category: 'CapEx',
      icon: CheckCircle,
      gradient: 'from-green-500 to-green-600',
      description: 'Track and expedite approval workflows with intelligent routing',
      path: '/finance/capex/approvals',
      licensed: true,
      stats: { active: 8, completed: 32 }
    },
    {
      id: 'capex-analytics',
      name: 'Analytics IQ',
      category: 'CapEx',
      icon: Activity,
      gradient: 'from-orange-500 to-orange-600',
      description: 'Analyze spending patterns and optimize capital allocation',
      path: '/finance/capex/analytics',
      licensed: true,
      stats: { saved: '₹1.2Cr' }
    },
    {
      id: 'capex-roi',
      name: 'ROI IQ',
      category: 'CapEx',
      icon: Calculator,
      gradient: 'from-purple-500 to-purple-600',
      description: 'Calculate returns and make data-driven investment decisions',
      path: '/finance/capex/roi',
      licensed: true,
      stats: { active: 5 }
    },
    // OpEx IQ Modules
    {
      id: 'opex-budget',
      name: 'Budget IQ',
      category: 'OpEx',
      icon: Briefcase,
      gradient: 'from-teal-500 to-teal-600',
      description: 'Plan and manage operational budgets with predictive insights',
      path: '/finance/opex/budget',
      licensed: true,
      stats: { active: 15, saved: '₹80L' }
    },
    {
      id: 'opex-expense',
      name: 'Expense IQ',
      category: 'OpEx',
      icon: DollarSign,
      gradient: 'from-indigo-500 to-indigo-600',
      description: 'Track and control operational expenses in real-time',
      path: '/finance/opex/expenses',
      licensed: true,
      stats: { active: 23, completed: 156 }
    },
    // HR IQ Modules
    {
      id: 'hr-recruitment',
      name: 'Recruitment IQ',
      category: 'HR',
      icon: Users,
      gradient: 'from-pink-500 to-pink-600',
      description: 'Streamline hiring with AI-powered candidate matching',
      path: '/hr/recruitment',
      licensed: false
    },
    // Compliance IQ Modules
    {
      id: 'compliance-audit',
      name: 'Audit IQ',
      category: 'Compliance',
      icon: Shield,
      gradient: 'from-red-500 to-red-600',
      description: 'Automate audit processes and ensure regulatory compliance',
      path: '/compliance/audit',
      licensed: false
    }
  ];

  const categories = ['all', 'CapEx', 'OpEx', 'HR', 'Compliance'];
  
  const filteredModules = selectedCategory === 'all' 
    ? iqModules 
    : iqModules.filter(m => m.category === selectedCategory);

  const handleModuleClick = (module: IQModule) => {
    if (!module.licensed) {
      toast.error("This module requires a license upgrade", {
        description: "Contact your administrator to enable this IQ module"
      });
      return;
    }
    router.push(module.path);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary/20 to-blue-600/20 rounded-full mb-4">
            <Sparkles className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-3">SynteraIQ Suite</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            AI-powered modules to transform your business operations with intelligent automation
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex justify-center gap-2 mb-8">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
              className="capitalize"
            >
              {cat === 'all' ? 'All Modules' : cat}
            </Button>
          ))}
        </div>

        {/* IQ Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredModules.map((module, index) => (
            <Card
              key={module.id}
              className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer ${
                !module.licensed ? 'opacity-75' : ''
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => handleModuleClick(module)}
            >
              {/* License Badge */}
              {!module.licensed && (
                <div className="absolute top-2 right-2 z-10">
                  <span className="px-2 py-1 text-xs bg-muted/80 backdrop-blur rounded-full flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Upgrade
                  </span>
                </div>
              )}

              <div className="p-6">
                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${module.gradient} flex items-center justify-center mb-4`}>
                  <module.icon className="h-7 w-7 text-white" />
                </div>

                {/* Category Badge */}
                <span className="text-xs font-medium text-muted-foreground mb-2 block">
                  {module.category}
                </span>

                {/* Title */}
                <h3 className="text-lg font-semibold mb-2">{module.name}</h3>

                {/* Description */}
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {module.description}
                </p>

                {/* Stats */}
                {module.stats && module.licensed && (
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    {module.stats.active && (
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        {module.stats.active} active
                      </span>
                    )}
                    {module.stats.completed && (
                      <span>{module.stats.completed} done</span>
                    )}
                    {module.stats.saved && (
                      <span className="text-green-600 font-medium">{module.stats.saved} saved</span>
                    )}
                  </div>
                )}
              </div>

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredModules.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No modules found in this category</p>
          </div>
        )}
      </div>
    </div>
  );
}