'use client';

import React from 'react';
import ApprovalAssistant from '../../../shared/components/ApprovalAssistant';
import { Plus, FileText, Clock } from 'lucide-react';

// Approval-specific flow options (limited to 3)
const approvalFlowOptions = [
  {
    id: 'view-pending',
    title: 'View Pending',
    description: 'Approvals waiting for action',
    icon: <Clock />,
    gradient: 'bg-gradient-to-br from-orange-400 to-orange-600',
    href: '/approvals/list?status=pending'
  },
  {
    id: 'create-proposal',
    title: 'Create Proposal',
    description: 'Start new CapEx request',
    icon: <Plus />,
    gradient: 'bg-gradient-to-br from-green-400 to-green-600',
    href: '/capex-proposal'
  },
  {
    id: 'view-all',
    title: 'View All',
    description: 'See all approval items',
    icon: <FileText />,
    gradient: 'bg-gradient-to-br from-blue-400 to-blue-600',
    href: '/approvals/list'
  }
];

const approvalMockResponses = {
  // Exact matches for action buttons
  'View Pending': 'You have 2 pending approvals:\n\n⏳ Manufacturing Equipment\n• Amount: ₹350,000\n• Requester: Mike Chen\n• Department: Operations\n• Waiting: 2 days\n• Priority: High\n🔘 Actions: [Approve] [Reject] [On Hold]\n\n⏳ Cloud Infrastructure Upgrade\n• Amount: ₹450,000\n• Requester: Sarah Johnson\n• Department: IT\n• Waiting: 1 day\n• Priority: Medium\n🔘 Actions: [Approve] [Reject] [On Hold]',
  'Create Proposal': 'Ready to create a new CapEx proposal!\n\n📝 Quick Start:\n• Choose project type (Budgeted/Unbudgeted)\n• Select AOP project or enter details\n• Add business justification\n• Attach supporting documents\n\nThe approval workflow will automatically route to the right approvers based on amount and department.',
  'View All': 'Approval Summary:\n\n📊 Total Requests: 7\n⏳ Pending: 2\n✅ Approved: 4\n❌ Rejected: 0\n🔄 In Review: 1\n\n💰 Total Value: ₹1.85M\n⏱️ Avg Response Time: 1.5 days',
  
  // Suggested action responses
  'Show approval details': 'Recent Approval Activity:\n\n✅ Marketing Platform (Approved)\n• Amount: ₹200,000\n• Approved by: Finance Director\n• Time to approval: 1 day\n• Comments: "Good ROI projections"\n\n🔄 Security Enhancement (In Review)\n• Amount: ₹150,000\n• Current approver: IT Director\n• Submitted: 3 days ago\n• Next: CFO approval required\n🔘 Actions: [Approve] [Reject] [On Hold]',
  'Check my approvals': 'Your Approval Queue:\n\n👤 Items requiring your action: 2\n\n1️⃣ Manufacturing Equipment\n• Review budget allocation\n• Verify vendor selection\n• Action needed by: Tomorrow\n🔘 Actions: [Approve] [Reject] [On Hold]\n\n2️⃣ Cloud Infrastructure\n• Technical review complete ✓\n• Awaiting your financial approval\n• SLA: 2 days remaining\n🔘 Actions: [Approve] [Reject] [On Hold]',
  'View approval workflow': 'Standard Approval Workflows:\n\n💵 Under ₹100K:\n• Department Head → Finance Manager\n\n💰 ₹100K - ₹500K:\n• Department Head → Director → CFO\n\n🏦 Over ₹500K:\n• Department Head → Director → CFO → CEO\n\n⚡ Fast Track Available:\n• Pre-approved AOP projects\n• Emergency requests',
  'Show pending by department': 'Pending Approvals by Department:\n\n🖥️ IT Department (1)\n• Cloud Infrastructure: ₹450,000\n• Status: Awaiting CFO\n🔘 Actions: [Approve] [Reject] [On Hold]\n\n🏭 Operations (1)\n• Manufacturing Equipment: ₹350,000\n• Status: Awaiting Director\n🔘 Actions: [Approve] [Reject] [On Hold]\n\n📱 Marketing (0)\n• All requests processed ✓',
  'Review SLA status': 'SLA Performance:\n\n🎯 Current Month:\n• On-time approvals: 94%\n• Average time: 1.5 days\n• Target: 3 days\n\n⚠️ At Risk (1):\n• Manufacturing Equipment\n• 1 day until SLA breach\n• Escalation email sent\n\n✅ Meeting SLA (6):\n• All other requests on track',
  'Export approval report': 'Approval Report Generated! 📊\n\nReport includes:\n• Monthly approval metrics\n• Department-wise breakdown\n• SLA compliance report\n• Approval cycle times\n• Bottleneck analysis\n\n📧 Sent to your email\n📥 Download available in Reports section',
  
  // Default action responses
  'Tell me more': 'Additional Approval Insights:\n\n📈 Trends:\n• 15% faster approvals vs last quarter\n• Budget utilization improved by 8%\n• Zero compliance violations\n\n🔍 Recommendations:\n• 2 proposals need expediting\n• Consider delegating IT approvals\n• Review approval limits for Q4',
  'Show details': 'Detailed Approval Metrics:\n\n⏱️ Performance:\n• Fastest approval: 4 hours\n• Longest approval: 5 days\n• Most efficient: IT dept (1.2 days avg)\n\n👥 Approver Stats:\n• Finance Director: 98% on-time\n• Operations Director: 92% on-time\n• CEO: 100% on-time\n\n💡 Process Improvements:\n• Digital signatures saved 0.5 days\n• Mobile approvals increased 40%',
  'What else can you do?': 'I can help you with:\n\n📋 Approval Management\n• Track approval status\n• Expedite urgent requests\n• View approval history\n• Manage delegations\n\n📊 Analytics & Reporting\n• SLA performance tracking\n• Bottleneck identification\n• Trend analysis\n• Custom reports\n\n🔔 Notifications\n• Set up alerts\n• Escalation rules\n• Reminder schedules\n• Status updates',
  
  // Individual Project Queries
  'summarize': 'Manufacturing Equipment Request Summary:\n\n📋 Project Overview:\n• Requester: Mike Chen, Operations Director\n• Amount: ₹350,000\n• Type: Budgeted (AOP Approved)\n\n🎯 Purpose:\nReplace aging production line equipment to increase capacity by 40% and reduce maintenance costs.\n\n📊 Key Details:\n• Equipment: CNC Machining Centers (3 units)\n• Vendor: TechnoMach Industries\n• Lead Time: 3-4 months\n• Installation: 2 weeks\n\n💼 Business Impact:\n• Increase production capacity from 1,000 to 1,400 units/month\n• Reduce downtime by 60%\n• Annual maintenance savings: ₹45,000\n\n🔘 Actions: [Approve] [Reject] [On Hold]',
  'roi': 'ROI Analysis for Manufacturing Equipment:\n\n💰 Financial Returns:\n• Initial Investment: ₹350,000\n• Annual Cost Savings: ₹185,000\n• Payback Period: 1.9 years\n• 5-Year NPV: ₹425,000\n• IRR: 28%\n\n📈 ROI Breakdown:\n• Increased Production Revenue: +₹140,000/year\n• Maintenance Savings: +₹45,000/year\n• Labor Efficiency: +₹25,000/year\n• Energy Savings: +₹15,000/year\n\n✅ ROI Verdict: Excellent - Well above 15% hurdle rate',
  'benefits': 'Project Benefits - Manufacturing Equipment:\n\n🏭 Operational Benefits:\n• 40% increase in production capacity\n• 60% reduction in unplanned downtime\n• Improved product quality and consistency\n• Enhanced worker safety features\n\n💰 Financial Benefits:\n• ₹185,000 annual cost savings\n• Reduced overtime costs\n• Lower maintenance expenses\n• Energy efficiency improvements\n\n🎯 Strategic Benefits:\n• Meet growing customer demand\n• Competitive advantage through faster delivery\n• Foundation for Industry 4.0 initiatives\n• Improved sustainability metrics',
  
  // Department Budget Queries
  'available budget': 'Department Budget Availability:\n\n🖥️ IT Department:\n• Total Budget: ₹800,000\n• Committed: ₹650,000\n• Available: ₹150,000 (18.75%)\n• Reserved for Q4: ₹50,000\n• True Available: ₹100,000\n\n🏭 Operations:\n• Total Budget: ₹500,000\n• Committed: ₹350,000\n• Available: ₹150,000 (30%)\n• No reservations\n\n📱 Marketing:\n• Total Budget: ₹300,000\n• Committed: ₹200,000\n• Available: ₹100,000 (33.33%)\n• Reserved for campaigns: ₹75,000\n• True Available: ₹25,000',
  'it budget': 'IT Department Budget Status:\n\n💼 Budget Overview:\n• Annual Budget: ₹800,000\n• YTD Spent: ₹650,000 (81.25%)\n• Remaining: ₹150,000\n• Q4 Allocation: ₹200,000\n\n📊 Budget Breakdown:\n• Infrastructure: ₹450,000 (allocated)\n• Security: ₹150,000 (allocated)\n• Software: ₹50,000 (spent)\n• Contingency: ₹150,000 (available)\n\n⚠️ Note: High utilization - prioritize critical projects only',
  'operations budget': 'Operations Department Budget Status:\n\n💼 Budget Overview:\n• Annual Budget: ₹500,000\n• YTD Spent: ₹350,000 (70%)\n• Remaining: ₹150,000\n• Q4 Allocation: ₹125,000\n\n📊 Budget Breakdown:\n• Equipment: ₹350,000 (committed)\n• Maintenance: ₹75,000 (allocated)\n• Training: ₹25,000 (available)\n• Reserve: ₹50,000 (available)\n\n✅ Healthy budget position for year-end',
  'marketing budget': 'Marketing Department Budget Status:\n\n💼 Budget Overview:\n• Annual Budget: ₹300,000\n• YTD Spent: ₹200,000 (66.67%)\n• Remaining: ₹100,000\n• Q4 Allocation: ₹100,000\n\n📊 Budget Breakdown:\n• Digital Platform: ₹200,000 (completed)\n• Q4 Campaigns: ₹75,000 (reserved)\n• Content Creation: ₹15,000 (allocated)\n• Contingency: ₹10,000 (available)\n\n📍 Limited flexibility for new initiatives',
  
  // Project Budget Queries
  'cloud infrastructure budget': 'Cloud Infrastructure Project Budget:\n\n💰 Project Financials:\n• Approved Budget: ₹450,000\n• Spent to Date: ₹320,000 (71.1%)\n• Remaining: ₹130,000\n• Projected Total: ₹445,000\n\n📊 Budget Breakdown:\n• Hardware: ₹250,000 (delivered)\n• Software Licenses: ₹70,000 (purchased)\n• Implementation: ₹80,000 (in progress)\n• Training: ₹30,000 (scheduled)\n• Contingency: ₹20,000 (unused)\n\n✅ On track - within budget',
  'manufacturing equipment budget': 'Manufacturing Equipment Project Budget:\n\n💰 Project Financials:\n• Approved Budget: ₹350,000\n• Committed: ₹350,000 (100%)\n• Spent to Date: ₹0 (pending approval)\n• Payment Schedule: 30% deposit upon approval\n\n📊 Budget Breakdown:\n• Equipment Cost: ₹300,000\n• Installation: ₹30,000\n• Training: ₹10,000\n• Spare Parts: ₹10,000\n\n⏳ Awaiting final approval to proceed',
  
  // Approval Statistics
  'how many approved': 'Approval Statistics - Current Period:\n\n✅ Approved Projects: 4\n• Marketing Platform: ₹200,000 ✓\n• Security Enhancement: ₹150,000 ✓\n• Software Upgrade: ₹50,000 ✓\n• Training Program: ₹25,000 ✓\n\n📊 Approval Metrics:\n• Total Approved Value: ₹425,000\n• Average Approval Time: 1.2 days\n• Approval Rate: 100% (4/4)\n\n📅 By Timeline:\n• This Week: 1 approved\n• This Month: 3 approved\n• This Quarter: 4 approved',
  'approved budget': 'Approved Budget by Department:\n\n🖥️ IT Department:\n• Total Approved: ₹650,000\n• Projects: 3\n• Largest: Cloud Infrastructure (₹450,000)\n• Utilization: 81.25% of annual budget\n\n🏭 Operations:\n• Total Approved: ₹350,000\n• Projects: 1 (pending final approval)\n• Largest: Manufacturing Equipment (₹350,000)\n• Utilization: 70% of annual budget\n\n📱 Marketing:\n• Total Approved: ₹200,000\n• Projects: 1\n• Largest: Digital Platform (₹200,000)\n• Utilization: 66.67% of annual budget\n\n💰 Total Approved YTD: ₹1,200,000',
  
  // Keyword matches
  'pending': 'You have 2 pending approvals that need attention:\n\n1. Manufacturing Equipment (₹350,000) - High Priority\n   🔘 [Approve] [Reject] [On Hold]\n\n2. Cloud Infrastructure (₹450,000) - Medium Priority\n   🔘 [Approve] [Reject] [On Hold]\n\nWould you like to review these now?',
  'approval': 'I can help you with approval-related tasks. You currently have 2 items in your queue and the average processing time is 1.5 days.\n\nWhat would you like to know about approvals?',
  'status': 'Current Approval Status:\n• Pending: 2 items (₹800,000)\n• In Review: 1 item (₹150,000)\n• Approved Today: 1 item (₹200,000)\n• This Week: 4 approvals completed',
  'help': 'I can assist with:\n• Viewing pending approvals\n• Checking approval workflows\n• Tracking SLA compliance\n• Creating new proposals\n• Generating reports\n\nWhat do you need help with?'
};

export default function CombinedAssistantFlow() {
  return (
    <ApprovalAssistant
      apiUrl="/api/chat/approvals"
      placeholder="Ask about approvals or choose an action..."
      gradient="from-green-500 to-green-600"
      useMockData={true}
      mockResponses={approvalMockResponses}
    />
  );
}