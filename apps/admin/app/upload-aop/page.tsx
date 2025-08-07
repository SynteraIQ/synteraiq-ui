'use client';

import { AIPopup, AIPopupWrapper } from "@synteraiq/design-system";
import { FileSpreadsheet } from 'lucide-react';
import { SmartUploadComponent } from '../../components/SmartUploadComponent';
import { UploadAopProjectResponse } from '../../types/aop';
// Removed AIPopup import as we're using an always-open panel
import AssistantFlow from './assistant/AssistantFlow';
import { messageSuggestions } from './assistant/messageSuggestions';



export default function UploadAOPPage() {
  // Removed popup state - assistant is always visible


  const handleUploadComplete = (result: UploadAopProjectResponse) => {
    console.log('Upload completed:', result);
   
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 p-6">
      <AIPopupWrapper>
        <div>
          {/* Header Section */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">AOP Upload</h1>
              <p className="text-gray-600 mt-2">Import your Annual Operating Plan projects for tracking and approvals</p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <FileSpreadsheet className="h-4 w-4" />
              <span>Excel format supported</span>
            </div>
          </div>


          {/* Upload Section */}
          <SmartUploadComponent
            onUploadComplete={handleUploadComplete}
          />

          <AIPopup
            title="AOP Assistant"
            headerClassName="bg-gradient-to-r from-purple-500 to-purple-600"
            messageSuggestions={messageSuggestions}
          >
            <AssistantFlow />
          </AIPopup>
        </div>


      </AIPopupWrapper>
    </div>
  );
}