import { redirect } from 'next/navigation';

type PageProps = {
  params: Promise<{ slug: string; playbookSlug: string }>;
};

/**
 * Budget URL is deprecated in the UI; send users to Projects (portfolio summary + columns live there).
 */
export default async function BudgetPage({ params }: PageProps) {
  const { slug, playbookSlug } = await params;
  redirect(`/${slug}/playbooks/${playbookSlug}/projects`);
}
