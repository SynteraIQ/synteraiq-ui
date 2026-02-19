import { redirect } from 'next/navigation';

/**
 * Redirect legacy documentation route to root-level /docs.
 */
export default function DocumentationRedirectPage() {
  redirect('/docs');
}
