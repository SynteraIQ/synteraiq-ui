'use client';

import { FileSpreadsheet } from 'lucide-react';
import { SmartUploadComponent } from '../../components/SmartUploadComponent';
import { UploadAopProjectResponse } from '../../types/aop';



export default function UploadAOPPage() {
  // Removed popup state - assistant is always visible


  const handleUploadComplete = (result: UploadAopProjectResponse) => {
    console.log('Upload completed:', result);

  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 p-6">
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

      </div>


    </div>
  );
}