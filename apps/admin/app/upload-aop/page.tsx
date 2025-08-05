'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@synteraiq/design-system";
import { FolderOpen } from 'lucide-react';
import { SmartUploadComponent } from '../../components/SmartUploadComponent';
import { smartUploadService, type SmartUploadResult, type UploadPreviewResult } from '../../lib/smart-upload-service';
// Removed AIPopup import as we're using an always-open panel
import IntegratedAssistantFlow from './assistant/IntegratedAssistantFlow';



export default function UploadAOPPage() {
  const router = useRouter();
  const [uploadHistory, setUploadHistory] = useState<any[]>([]);
  const [lastUploadResult, setLastUploadResult] = useState<SmartUploadResult | null>(null);
  const [isLoadingLastUpload, setIsLoadingLastUpload] = useState(true);
  // Removed popup state - assistant is always visible



  // Fetch upload history and last upload result
  useEffect(() => {
    const fetchUploadData = async () => {
      try {
        const [history, lastUpload] = await Promise.all([
          smartUploadService.getUploadHistory(5),
          smartUploadService.getLastUploadResult()
        ]);
        
        setUploadHistory(history.history || []);
        setLastUploadResult(lastUpload);
      } catch (error) {
        console.error('Failed to fetch upload data:', error);
      } finally {
        setIsLoadingLastUpload(false);
      }
    };

    fetchUploadData();
  }, []);


  const handleUploadComplete = (result: SmartUploadResult) => {
    console.log('Upload completed:', result);
    setLastUploadResult(result); // Update the last upload result immediately
    // Refresh projects list
    window.location.reload();
  };

  const handlePreviewComplete = (result: UploadPreviewResult) => {
    console.log('Preview completed:', result);
  };

  return (
    <div className="min-h-screen bg-white p-4">
      <div className="max-w-5xl mx-auto pr-96">
        {/* Header Section */}
        <div className="mb-4">
          <h1 className="text-xl font-bold text-gray-900 mb-1">
            Upload AOP
          </h1>
          <p className="text-xs text-gray-600">
            Let’s get your proposals moving — upload your project list to get started.
          </p>
        </div>
        

        {/* Upload Section */}
        <SmartUploadComponent 
          onUploadComplete={handleUploadComplete}
          onPreviewComplete={handlePreviewComplete}
        />

        {/* Recent Uploads */}
        {uploadHistory.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-4 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Recent Uploads</h3>
            <div className="space-y-2">
              {uploadHistory.map((upload) => (
                <div key={upload.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <FolderOpen className="h-4 w-4 text-gray-400" />
                    <div>
                      <h4 className="font-medium text-gray-900 text-sm">
                        {upload.filename}
                      </h4>
                      <p className="text-xs text-gray-500">
                        {smartUploadService.formatFileSize(upload.file_size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      upload.status === 'completed' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {upload.status}
                    </span>
                    {/* <span className={`text-sm font-medium ${smartUploadService.getQualityScoreColor(upload.quality_score)}`}>
                      {smartUploadService.formatQualityScore(upload.quality_score)}
                    </span> */}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Assistant Panel - Always Open */}
      <div className="fixed bottom-4 sm:bottom-8 md:bottom-12 right-4 sm:right-6 w-72 sm:w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-30">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-t-lg">
          <h3 className="text-sm font-semibold">Upload Assistant</h3>
        </div>
        <div className="h-[calc(60vh)] sm:h-[calc(55vh)] md:h-[calc(50vh)] flex flex-col overflow-hidden">
          <IntegratedAssistantFlow />
        </div>
      </div>
    </div>
  );
} 