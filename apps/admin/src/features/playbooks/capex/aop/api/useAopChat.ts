import { useMutateChatMessage } from '@/src/features/platform/chat/api/useMutateChatMessage';
import { useAopIQ } from '@/src/features/playbooks/capex/providers/AopIQContext';

/**
 * Custom hook for AOP-specific chat functionality
 * Adds AOP context to chat messages
 */
export const useAopChat = () => {
  const chatMutation = useMutateChatMessage();
  const { selectedUpload, uploadHistory } = useAopIQ();

  const sendAopMessage = async (message: string, sessionId?: string) => {
    // Build AOP-specific context
    const aopContext = {
      module: 'aop',
      selected_upload: selectedUpload ? {
        id: selectedUpload.id,
        fileName: selectedUpload.fileName,
        fiscalYear: selectedUpload.fiscalYear,
        status: selectedUpload.status,
        projectCount: selectedUpload.projectCount,
        successRate: selectedUpload.successRate
      } : null,
      recent_uploads_count: uploadHistory.length,
      latest_upload: uploadHistory[0] ? {
        fileName: uploadHistory[0].fileName,
        uploadDate: uploadHistory[0].uploadDate,
        status: uploadHistory[0].status
      } : null
    };

    return chatMutation.mutateAsync({
      message,
      agent_type: 'aop', // Use AOP-specific agent
      session_id: sessionId,
      context: aopContext
    });
  };

  return {
    sendMessage: sendAopMessage,
    isLoading: chatMutation.isPending,
    error: chatMutation.error
  };
};