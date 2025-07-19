'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { FolderOpen, DollarSign, Users, Calendar, TrendingUp, BarChart3, Brain } from 'lucide-react';
import { SmartUploadComponent } from '../../components/SmartUploadComponent';
import { ProjectService } from '../../lib/project-service';
import { smartUploadService, type SmartUploadResult, type UploadPreviewResult } from '../../lib/smart-upload-service';

import { Project } from '../../lib/project-service';

interface ProjectStats {
  totalProjects: number;
  totalBudget: number;
  activeProjects: number;
}

export default function UploadAOPPage() {
  const router = useRouter();
  const [existingProjects, setExistingProjects] = useState<Project[]>([]);
  const [projectStats, setProjectStats] = useState<ProjectStats>({
    totalProjects: 0,
    totalBudget: 0,
    activeProjects: 0
  });
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [uploadHistory, setUploadHistory] = useState<any[]>([]);
  const [lastUploadResult, setLastUploadResult] = useState<SmartUploadResult | null>(null);
  const [isLoadingLastUpload, setIsLoadingLastUpload] = useState(true);

  // Fetch existing projects on component mount
  useEffect(() => {
    const fetchExistingProjects = async () => {
      try {
        const projectService = ProjectService.getInstance();
        
        // Check API mode from localStorage and set it in ProjectService
        const apiMode = localStorage.getItem('api_mode') === 'true';
        projectService.setApiMode(apiMode);
        
        const projects = await projectService.getProjects();
        const stats = await projectService.getProjectStats();
        
        setExistingProjects(projects.slice(0, 5)); // Show first 5 projects
        setProjectStats({
          totalProjects: stats.totalProjects,
          totalBudget: stats.totalBudget,
          activeProjects: stats.activeProjects
        });
      } catch (error) {
        console.error('Failed to fetch existing projects:', error);
      } finally {
        setIsLoadingProjects(false);
      }
    };

    fetchExistingProjects();
  }, []);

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
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Upload AOP
          </h1>
          <p className="text-sm text-gray-600">
            Upload your Approved Project List to initialize budget lines and create CapEx projects
          </p>
        </div>
       
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Smart Upload Section - Takes 2 columns */}
          <div className="xl:col-span-2 space-y-4">
            <SmartUploadComponent 
              onUploadComplete={handleUploadComplete}
              onPreviewComplete={handlePreviewComplete}
            />
            
            {/* AI Processing Results */}
            <div className="bg-white rounded-lg p-3 shadow-sm border">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">AI Processing Results</h2>
                <p className="text-sm text-gray-600">Intelligent analysis and processing summary from your last upload</p>
              </div>
              <div>
                {isLoadingLastUpload ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : lastUploadResult ? (
                  <>
                    {/* Summary Stats */}
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                        <div>
                          <div className="text-lg font-bold text-green-600">
                            {lastUploadResult.processing_details.steps_completed}/{lastUploadResult.processing_details.agent_results.length}
                          </div>
                          <div className="text-xs text-gray-600">Agents Completed</div>
                        </div>
                        <div>
                          <div className={`text-lg font-bold ${smartUploadService.getQualityScoreColor(lastUploadResult.quality_score)}`}>
                            {smartUploadService.formatQualityScore(lastUploadResult.quality_score)}
                          </div>
                          <div className="text-xs text-gray-600">Quality Score</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-purple-600">
                            {lastUploadResult.processing_time.toFixed(1)}s
                          </div>
                          <div className="text-xs text-gray-600">Total Time</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-blue-600">
                            {lastUploadResult.projects_created}
                          </div>
                          <div className="text-xs text-gray-600">Projects Created</div>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Agent Results */}
                    <div className="space-y-3">
                      {lastUploadResult.processing_details.agent_results.map((step, index) => (
                        <div key={index} className="bg-white border border-gray-200 rounded-lg shadow-sm">
                          <div className="p-3 border-b border-gray-100">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                  <span className="text-base">{smartUploadService.getProcessingStepIcon(step.agent)}</span>
                                </div>
                                <div>
                                  <h3 className="text-sm font-semibold text-gray-900">{smartUploadService.getProcessingStepName(step.agent)}</h3>
                                  <p className="text-xs text-gray-600">
                                    {step.success ? 'Processing completed successfully' : 'Processing encountered issues'}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-3">
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  step.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {step.success ? 'Success' : 'Failed'}
                                </span>
                                <span className="text-xs text-gray-500">{step.processing_time.toFixed(1)}s</span>
                              </div>
                            </div>
                          </div>
                          <div className="p-3">
                            {/* Agent Insights */}
                            {Object.keys(step.insights).length > 0 && (
                              <div className="mb-3">
                                <h4 className="text-xs font-medium text-gray-900 mb-2">Processing Insights</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                  {Object.entries(step.insights).map(([key, value]) => (
                                    <div key={key} className="bg-gray-50 p-2 rounded-lg">
                                      <div className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                                        {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                      </div>
                                      <div className="text-sm font-semibold text-gray-900 mt-1">
                                        {typeof value === 'number' ? value.toLocaleString() : String(value)}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Errors and Warnings */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {/* Errors */}
                              {step.errors.length > 0 && (
                                <div>
                                  <h4 className="text-xs font-medium text-red-900 mb-2 flex items-center">
                                    <span className="text-red-500 mr-1">⚠️</span>
                                    Errors Found ({step.errors.length})
                                  </h4>
                                  <div className="space-y-2">
                                    {step.errors.map((error, errorIndex) => (
                                      <div key={errorIndex} className="bg-red-50 border border-red-200 rounded-lg p-2">
                                        <div className="text-xs text-red-800">{error}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Warnings */}
                              {step.warnings.length > 0 && (
                                <div>
                                  <h4 className="text-xs font-medium text-yellow-900 mb-2 flex items-center">
                                    <span className="text-yellow-500 mr-1">⚠️</span>
                                    Warnings ({step.warnings.length})
                                  </h4>
                                  <div className="space-y-2">
                                    {step.warnings.map((warning, warningIndex) => (
                                      <div key={warningIndex} className="bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                                        <div className="text-xs text-yellow-800">{warning}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Agent-specific details */}
                            {step.agent === 'data_processor' && (
                              <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <h4 className="text-xs font-medium text-blue-900 mb-2">Data Processing Details</h4>
                                <div className="text-xs text-blue-800">
                                  <p>• Analyzed file structure and content</p>
                                  <p>• Mapped columns to standard format</p>
                                  <p>• Applied data cleaning and normalization</p>
                                  <p>• Extracted key project information</p>
                                </div>
                              </div>
                            )}

                            {step.agent === 'validator' && (
                              <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                <h4 className="text-xs font-medium text-green-900 mb-2">Validation Details</h4>
                                <div className="text-xs text-green-800">
                                  <p>• Verified data integrity and completeness</p>
                                  <p>• Checked business rules and constraints</p>
                                  <p>• Validated budget amounts and dates</p>
                                  <p>• Ensured compliance with AOP standards</p>
                                </div>
                              </div>
                            )}

                            {step.agent === 'enricher' && (
                              <div className="mt-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                                <h4 className="text-xs font-medium text-purple-900 mb-2">Data Enrichment Details</h4>
                                <div className="text-xs text-purple-800">
                                  <p>• Added metadata and categorization</p>
                                  <p>• Calculated risk scores and priorities</p>
                                  <p>• Generated project insights and recommendations</p>
                                  <p>• Enhanced data with AI-powered analysis</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Overall Recommendations */}
                    {lastUploadResult.recommendations.length > 0 && (
                      <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <h4 className="text-xs font-medium text-amber-900 mb-2 flex items-center">
                          <span className="text-amber-500 mr-1">💡</span>
                          AI Recommendations
                        </h4>
                        <div className="space-y-1">
                          {lastUploadResult.recommendations.map((recommendation, index) => (
                            <div key={index} className="flex items-start space-x-2">
                              <span className="text-amber-500 mt-0.5">•</span>
                              <span className="text-xs text-amber-800">{recommendation}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <Brain className="h-6 w-6 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">No upload results yet</p>
                    <p className="text-xs">Upload your first AOP file to see AI processing results</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Stats & Upload History */}
          <div className="space-y-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-4">
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-600">Total Budget</p>
                      <p className="text-lg font-bold text-gray-900">${projectStats.totalBudget.toLocaleString()}</p>
                    </div>
                    <div className="p-2 bg-green-100 rounded-lg">
                      <DollarSign className="h-4 w-4 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-600">Total Projects</p>
                      <p className="text-lg font-bold text-gray-900">{projectStats.totalProjects}</p>
                      <p className="text-xs text-gray-500">Active: {projectStats.activeProjects}</p>
                    </div>
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FolderOpen className="h-4 w-4 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-600">Team Members</p>
                      <p className="text-lg font-bold text-gray-900">24</p>
                    </div>
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Users className="h-4 w-4 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Upload History */}
            {uploadHistory.length > 0 && (
              <div className="bg-white rounded-lg p-3 shadow-sm border">
                <h3 className="text-base font-semibold text-gray-900 mb-3">Recent Uploads</h3>
                <p className="text-xs text-gray-600 mb-3">Latest file uploads and processing results</p>
                <div className="space-y-2">
                  {uploadHistory.map((upload) => (
                    <div key={upload.id} className="p-2 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-gray-900 text-xs truncate">
                          {upload.filename}
                        </h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          upload.status === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {upload.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <span>{smartUploadService.formatFileSize(upload.file_size)}</span>
                        <span className={`font-medium ${smartUploadService.getQualityScoreColor(upload.quality_score)}`}>
                          {smartUploadService.formatQualityScore(upload.quality_score)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 