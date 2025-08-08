import React from 'react';
import { Upload, FileText, CheckCircle } from 'lucide-react';

export const aopNavigation = {
  title: "Upload AOP",
  description: "Upload Annual Operating Plan documents",
  icon: <Upload />,
  href: "/upload-aop",
  gradient: "bg-gradient-to-br from-blue-500 to-blue-600"
}

export const capexNavigation = {
  title: "CapEx Proposals",
  description: "Submit capital expenditure proposals",
  icon: <FileText />,
  href: "/capex-proposal",
  gradient: "bg-gradient-to-br from-orange-600 to-orange-700"
}

export const approvalsNavigation = {
  title: "Track Approvals",
  description: "Monitor approval request status",
  icon: <CheckCircle />,
  href: "/approvals",
  gradient: "bg-gradient-to-br from-green-500 to-green-600"
}

export const navigationFlowOptions = [
  aopNavigation,
  capexNavigation,
  approvalsNavigation
];