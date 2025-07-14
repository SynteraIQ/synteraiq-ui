'use client';
import { useOrgAssistant } from '../context/OrgAssistantContext';
import { MessageCircle } from 'lucide-react';

export function AssistantCards({ onAssistantSelected }: { onAssistantSelected: () => void }) {
  const {
    assistants,
    selectedOrgId,
    selectedAssistantId,
    setAssistant,
  } = useOrgAssistant();

  const orgAssistants = assistants.filter(a => a.orgId === selectedOrgId);

  const handleAssistantSelect = (assistantId: string) => {
    setAssistant(assistantId);
    onAssistantSelected();
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-[60vh]">
      <h1 className="text-4xl font-bold mb-2 mt-8">Welcome!</h1>
      <p className="text-lg text-gray-600 mb-8">Which assistant do you want us to use?</p>
      <div className="flex gap-8">
        {orgAssistants.map(a => (
          <button
            key={a.id}
            onClick={() => handleAssistantSelect(a.id)}
            className={`border-2 rounded-xl px-10 py-8 flex flex-col items-center gap-4 transition-all hover:shadow-lg focus:ring-2 focus:ring-blue-500 ${
              selectedAssistantId === a.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 bg-white'
            }`}
            style={{ minWidth: 220 }}
          >
            <MessageCircle className="w-12 h-12 text-gray-400" />
            <div className="text-xl font-semibold">{a.name}</div>
            <div className="text-gray-500 text-base">Role: {a.role}</div>
          </button>
        ))}
      </div>
    </main>
  );
} 