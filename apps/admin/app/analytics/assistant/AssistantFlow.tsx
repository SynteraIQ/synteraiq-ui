'use client';

import { Card, CardContent, Flow, FlowHeader } from '@synteraiq/design-system';
import { ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { navigationFlowOptions } from '../../../shared/flows/NavigationFlow';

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
              {React.isValidElement(icon) ? React.cloneElement(icon, { className: "h-5 w-5" } as any) : icon}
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
 

  return (
    <div className="space-y-3">
      <FlowHeader title='Quick Actions' description='Choose an option to get started' />
      <Flow options={navigationFlowOptions} />
    </div>
  );
}