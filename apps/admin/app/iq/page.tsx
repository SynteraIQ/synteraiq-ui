"use client";

import { Button } from "@synteraiq/design-system/shadcn/button";
import { Card } from "@synteraiq/design-system/shadcn/card";
import { 
  Sparkles,
  FileSignature,
  CheckCircle,
  Activity,
  Calculator,
  ArrowRight,
  FolderOpen,
  Upload
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type IQModule = {
  id: string;
  name: string;
  icon: any;
  gradient: string;
  description: string;
  path: string;
  available: boolean;
};

export default function IQPage() {
  const router = useRouter();

  // CapEx IQ Modules
  const iqModules: IQModule[] = [
    {
      id: 'capex-aop',
      name: 'AOP IQ',
      icon: Upload,
      gradient: 'from-purple-500 to-purple-600',
      description: 'Upload and manage Annual Operating Plans by fiscal year',
      path: '/finance/capex/aop',
      available: true
    },
    {
      id: 'capex-projects',
      name: 'Projects IQ',
      icon: FolderOpen,
      gradient: 'from-cyan-500 to-cyan-600',
      description: 'View and analyze projects from uploaded AOPs',
      path: '/finance/capex/projects',
      available: true
    },
    {
      id: 'capex-proposal',
      name: 'Proposal IQ',
      icon: FileSignature,
      gradient: 'from-blue-500 to-blue-600',
      description: 'Manage CapEx proposals with AI assistance',
      path: '/finance/capex/proposal',
      available: true
    },
    {
      id: 'capex-approval',
      name: 'Approval IQ',
      icon: CheckCircle,
      gradient: 'from-green-500 to-green-600',
      description: 'Track and expedite approval workflows',
      path: '/finance/capex/approvals',
      available: false
    },
    {
      id: 'capex-analytics',
      name: 'Analytics IQ',
      icon: Activity,
      gradient: 'from-orange-500 to-orange-600',
      description: 'Analyze spending patterns and trends',
      path: '/finance/capex/analytics',
      available: false
    },
    {
      id: 'capex-roi',
      name: 'ROI IQ',
      icon: Calculator,
      gradient: 'from-indigo-500 to-indigo-600',
      description: 'Calculate returns on investments',
      path: '/finance/capex/roi',
      available: false
    }
  ];

  const handleModuleClick = (module: IQModule) => {
    if (!module.available) {
      toast.info("Coming soon!", {
        description: `${module.name} is currently under development`
      });
      return;
    }
    router.push(module.path);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary/20 to-blue-600/20 rounded-full mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">SynteraIQ CapEx Advisor</h1>
          <p className="text-muted-foreground">
            AI-powered intelligence for capital expenditure decisions
          </p>
        </div>

        {/* IQ Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {iqModules.map((module, index) => (
            <Card
              key={module.id}
              className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer group ${
                !module.available ? 'opacity-75' : ''
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => handleModuleClick(module)}
            >
              <div className="p-6">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${module.gradient} flex items-center justify-center flex-shrink-0`}>
                    <module.icon className="h-6 w-6 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">{module.name}</h3>
                      {!module.available && (
                        <span className="px-2 py-0.5 text-xs bg-muted rounded-full">
                          Soon
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground">
                      {module.description}
                    </p>
                  </div>

                  {/* Arrow */}
                  {module.available && (
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors mt-1" />
                  )}
                </div>
              </div>

              {/* Hover Overlay */}
              {module.available && (
                <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}