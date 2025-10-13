import { notFound } from 'next/navigation';
import { SlugProvider } from '@/src/providers/SlugContext';

// Function to validate slug - only check for reserved routes
async function validateSlug(slug: string): Promise<boolean> {
  // Check if slug matches a reserved route (should not be allowed)
  // Note: 'synteraiq' is now allowed as it's a valid account slug
  // 'admin' is reserved for platform-level admin routes (/admin/accounts, /admin/provision-account)
  const reservedRoutes = ['auth', 'getting-started', 'health', 'api', 'admin'];
  if (reservedRoutes.includes(slug.toLowerCase())) {
    return false; // Don't allow reserved routes as slugs
  }
  
  // Accept any non-reserved slug
  // TODO: In production, validate against actual account slugs from API
  return true;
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