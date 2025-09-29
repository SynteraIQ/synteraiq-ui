import WorkspaceLandingView from '../views/WorkspaceLandingView';

export default async function WorkspacePage({ params }: { params: Promise<{ slug: string; workspaceSlug: string }> }) {
  const { slug, workspaceSlug } = await params;
  return <WorkspaceLandingView accountSlug={slug} workspaceSlug={workspaceSlug} />;
}


