'use client';

import React from 'react';
import { Card, CardContent } from '@synteraiq/design-system';
import { Upload, FileText, CheckCircle, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface FlowCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  gradient: string;
}

const FlowCard: React.FC<FlowCardProps> = ({ title, description, icon, href, gradient }) => {
  const router = useRouter();

  const handleClick = () => {
    router.push(href);
  };

  return (
    <Card 
      className="cursor-pointer transition-all duration-200 hover:shadow-md hover:scale-[1.02] border border-gray-200"
      onClick={handleClick}
    >
      <CardContent className="p-3">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 ${gradient} rounded-lg flex items-center justify-center flex-shrink-0`}>
            <div className="text-white">
              {React.cloneElement(icon as React.ReactElement, { className: "h-5 w-5" })}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-gray-900 text-sm truncate">{title}</h3>
            <p className="text-xs text-gray-500 line-clamp-2">{description}</p>
          </div>
          <ArrowRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
};

export default function AssistantFlow() {
  const flowOptions = [
    {
      title: "Upload AOP",
      description: "Upload Annual Operating Plan documents",
      icon: <Upload />,
      href: "/upload-aop",
      gradient: "bg-gradient-to-br from-blue-500 to-blue-600"
    },
    {
      title: "CapEx Proposals",
      description: "Submit capital expenditure proposals",
      icon: <FileText />,
      href: "/capex-proposals", 
      gradient: "bg-gradient-to-br from-purple-500 to-purple-600"
    },
    {
      title: "Track Approvals",
      description: "Monitor approval request status",
      icon: <CheckCircle />,
      href: "/track-approvals",
      gradient: "bg-gradient-to-br from-green-500 to-green-600"
    }
  ];

  return (
    <div className="space-y-3">
      <div className="text-center mb-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Quick Actions</h2>
        <p className="text-xs text-gray-500">Choose an option to get started</p>
      </div>
      
      <div className="space-y-2">
        {flowOptions.map((option, index) => (
          <FlowCard key={index} {...option} />
        ))}
      </div>
    </div>
  );
}