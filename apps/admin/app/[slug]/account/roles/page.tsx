'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { RolesListView } from './views/RolesListView';

export default function AccountRolesPage() {
  const { slug } = useRequiredSlug();

  return (
    <IQPanelWrapper>
      <RolesListView accountSlug={slug} />
    </IQPanelWrapper>
  );
}


