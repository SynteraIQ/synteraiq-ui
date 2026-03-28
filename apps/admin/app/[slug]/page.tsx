'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AccountIQLanding } from './views/AccountIQLanding';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useAccountPlaybooks } from '@/src/features/platform/playbooks/hooks/usePlaybooks';
import type { Playbook } from '@/src/features/platform/playbooks/hooks/usePlaybooks';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';

/** Only redirect to first playbook when user explicitly landed from root or login (landing=1). */
const LANDING_PARAM = 'landing';

export default function AccountPage() {
    const { slug } = useRequiredSlug();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user } = useAuth();

    // Get account playbooks to check if we should redirect to first assistant
    const { playbooks, loading } = useAccountPlaybooks(user?.account_id);

    // Redirect to first assistant only when coming from root or login. CapEx lands on Budget.
    useEffect(() => {
        if (searchParams.get(LANDING_PARAM) !== '1') return;
        if (!loading && playbooks && playbooks.length > 0) {
            const firstAssistant = playbooks.find((pb: Playbook) => pb.playbook_type === 'standard_product');
            if (firstAssistant) {
                const base = `/${slug}/playbooks/${firstAssistant.slug}`;
                const target = firstAssistant.slug === 'capex' ? `${base}/projects` : base;
                router.replace(target);
            }
        }
    }, [loading, playbooks, slug, router, searchParams]);

    const views: IQPanelViewType[] = [
        {
            id: 'account-landing',
            mainComponent: (
                <AccountIQLanding
                    accountSlug={slug}
                />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}