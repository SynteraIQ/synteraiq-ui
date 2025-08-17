// @apps/admin/app/finance/capex/page.tsx
import { redirect } from 'next/navigation';
export default function Page() { redirect('/finance/capex/insights'); }
export const metadata = {
  title: 'CapEx Management',
  description: 'Manage your capital expenditures efficiently with our AI-powered assistant.',
};
export const dynamic = 'force-dynamic'; // Ensure this page is always server-rendered