import { redirect } from 'next/navigation';

export default async function AskAllRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/${slug}/knowledge/ask-v2`);
}
