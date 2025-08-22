import { ApprovalActions } from '@/src/features/approvals/model/types';
import { Card, CardContent, Header, IQPanelView, useIqPanel, When } from '@synteraiq/design-system';
import { ShieldQuestionMark } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { SmartUploadComponent } from '@/components/SmartUploadComponent';
import { AopUploadHistory } from '@/src/features/aop/ui/AopUploadHistory/AopUploadHistory';
import { useQueryClient } from '@tanstack/react-query';

export const AOPUploadView = () => {

    const router = useRouter();
    const queryClient = useQueryClient();

    const handleGoBack = () => {
        router.push('/iq');
    };

    const handleUploadComplete = () => {
        console.log("Upload completed");
        // Refresh the upload history by invalidating the query
        queryClient.invalidateQueries({ queryKey: ['aop-upload-history'] });
    };

    return (
        <IQPanelView

            inputPlaceholder="Ask about AOP Upload history..."

            quickActions={[
                {
                    id: 'AOP Upload History',
                    label: '📝 AOP Upload History',
                    userPrompt: 'AOP Upload History',
                    //href: '/finance/capex/proposals?view=list-aop-upload-history',
                }
            ]}

            isSidebarOpen={true}
            // Avoid passing props to these components. Use the provider instead
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: "Insights" },
                { id: 'details', label: 'Details', component: "Details" },
            ]}
        >

            <Header
                backButton
                onBack={handleGoBack}
                title="AOP Upload"
                description="Upload and manage Annual Operating Plan files"
                icon={<ShieldQuestionMark className="h-4 w-4 text-blue-600" />}
            />

            <div className="space-y-4">
                <SmartUploadComponent
                    onUploadComplete={handleUploadComplete}
                />

                {/* Always show upload history */}
                <AopUploadHistory />
            </div>

        </IQPanelView>
    );
}