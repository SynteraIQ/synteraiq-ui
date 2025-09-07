import { notFound } from 'next/navigation';
import { SlugProvider } from '@/src/providers/SlugContext';

// Mock function to validate slug - replace with API call
async function validateSlug(slug: string): Promise<boolean> {
  // For now, accept any slug for testing
  // TODO: Replace with actual API call to validate slug exists
  const validSlugs = ['acme-corp', 'test-company', 'beezops', 'demo'];
  
  // Also check if slug matches a reserved route (should not be allowed)
  const reservedRoutes = ['synteraiq', 'auth', 'getting-started', 'health', 'api', 'admin'];
  if (reservedRoutes.includes(slug.toLowerCase())) {
    return false; // Don't allow reserved routes as slugs
  }
  
  return validSlugs.includes(slug.toLowerCase());
}

export default async function SlugLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  // Await the params promise (Next.js 15 requirement)
  const { slug } = await params;
  
  // Validate that the slug exists
  const isValid = await validateSlug(slug);
  
  if (!isValid) {
    notFound(); // Shows 404 page
  }

  return (
    <SlugProvider slug={slug}>
      {children}
    </SlugProvider>
  );
}