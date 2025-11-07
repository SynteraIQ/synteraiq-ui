'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { IQPanelChatMessages } from './IQPanelChatMessages';
import { IQPanelChatInput } from './IQPanelChatInput';
import { IQPanelChatQuickActions } from './IQPanelChatQuickActions';
import { useIqPanel } from './IqPanelProvider';
import { Button } from '../../../shared/ui/Button/Button';

interface IQPanelMainProps {
    // Minimal props since components will use context
}

export const IQPanelMain: React.FC<IQPanelMainProps> = () => {
    const { activeView, isShowingChat, setIsShowingChat, showChatEnabled, bottomComponent } = useIqPanel();

    return (
        <div className="w-full h-full flex flex-col px-2 pb-3">
            {/* Back button when showing chat */}
            {showChatEnabled && isShowingChat && (
                <div className="flex items-center mb-3 flex-shrink-0">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsShowingChat(false)}
                        className="flex items-center gap-2 px-2"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                    </Button>
                </div>
            )}

            <div className="flex-1 overflow-hidden min-h-0">
                {/* Messages area - matches CapexConversation structure */}
                {showChatEnabled && isShowingChat ? <IQPanelChatMessages /> : (
                    <div className="h-full overflow-y-auto px-2">
                        {activeView?.mainComponent}
                    </div>
                )}
            </div>

            {showChatEnabled ? (
                <div className="flex flex-col space-y-2 flex-shrink-0 mt-1">
                    {/* Quick Actions - above input, no label */}
                    <IQPanelChatQuickActions />

                    {/* Input - matches CapexConversation structure */}
                    <IQPanelChatInput />
                </div>
            ) : (
                bottomComponent && (
                    <div className="flex-shrink-0 mt-auto">
                        {bottomComponent}
                    </div>
                )
            )}
        </div>
    );
};

export default IQPanelMain;
