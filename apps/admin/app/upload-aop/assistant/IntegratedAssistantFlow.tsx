'use client';

import React from 'react';
import IntegratedAssistant from '../../../shared/components/IntegratedAssistant';
import { Upload, FileText, CheckCircle } from 'lucide-react';

// Upload AOP-specific flow options (limited to 3)
const uploadFlowOptions = [
  {
    id: 'upload-file',
    title: 'Upload AOP File',
    description: 'Select and upload file',
    icon: <Upload />,
    gradient: 'bg-gradient-to-br from-blue-400 to-blue-600',
    href: '#upload'
  },
  {
    id: 'file-format',
    title: 'File Format Guide',
    description: 'View accepted formats',
    icon: <FileText />,
    gradient: 'bg-gradient-to-br from-green-400 to-green-600',
    href: '#format-guide'
  },
  {
    id: 'validation-status',
    title: 'Check Validation',
    description: 'View upload status',
    icon: <CheckCircle />,
    gradient: 'bg-gradient-to-br from-purple-400 to-purple-600',
    href: '#validation'
  }
];

const uploadMockResponses = {
  // Exact matches for action buttons
  'Upload AOP File': 'Ready to upload your AOP file!\n\n📁 Accepted formats:\n• Excel (.xlsx, .xls)\n• CSV (.csv)\n• JSON (.json)\n\n📏 File size limit: 50MB\n\nDrag and drop your file or click the upload button to begin.',
  'File Format Guide': 'AOP File Format Requirements:\n\n📊 Excel/CSV Format:\n• Column A: Project ID\n• Column B: Project Name\n• Column C: Department\n• Column D: Budget Amount\n• Column E: Start Date\n• Column F: End Date\n• Column G: Status\n\n📋 JSON Format:\n```json\n{\n  "projects": [{\n    "id": "string",\n    "name": "string",\n    "department": "string",\n    "budget": number,\n    "startDate": "YYYY-MM-DD",\n    "endDate": "YYYY-MM-DD",\n    "status": "string"\n  }]\n}\n```',
  'Check Validation': 'No recent uploads to validate.\n\nWhen you upload a file, I\'ll check for:\n• ✓ Correct file format\n• ✓ Required columns present\n• ✓ Valid data types\n• ✓ Date format consistency\n• ✓ Budget calculations\n• ✓ Duplicate entries',
  
  // Suggested action responses
  'Download template': 'Template download started! 📥\n\nThe AOP template includes:\n• Pre-formatted columns\n• Sample data row\n• Data validation rules\n• Instructions sheet\n\n💡 Tip: Use the template to ensure your data matches the required format.',
  'View sample data': 'Sample AOP Data:\n\n🏗️ Project: Infrastructure Upgrade\n• ID: PROJ-2024-001\n• Department: IT\n• Budget: ₹450,000\n• Start: 2024-01-15\n• End: 2024-12-31\n• Status: Approved\n\n🏭 Project: Equipment Purchase\n• ID: PROJ-2024-002\n• Department: Operations\n• Budget: ₹350,000\n• Start: 2024-02-01\n• End: 2024-09-30\n• Status: In Review',
  'Common errors': 'Common Upload Errors & Solutions:\n\n❌ "Invalid file format"\n→ Use .xlsx, .csv, or .json files only\n\n❌ "Missing required columns"\n→ Ensure all 7 required columns are present\n\n❌ "Invalid date format"\n→ Use YYYY-MM-DD format\n\n❌ "Budget must be numeric"\n→ Remove currency symbols and commas\n\n❌ "Duplicate project ID"\n→ Each project must have unique ID',
  'Validate my file': 'To validate your file before upload:\n\n1️⃣ Check column headers match exactly\n2️⃣ Verify date formats (YYYY-MM-DD)\n3️⃣ Ensure budgets are numbers only\n4️⃣ Confirm no duplicate project IDs\n5️⃣ Remove empty rows\n\n💡 I can help validate once you upload!',
  'Import history': 'Recent Import History:\n\n📅 Last successful import: None\n📊 Total projects imported: 0\n⏱️ Average processing time: N/A\n\nOnce you start importing, I\'ll track:\n• Import success rate\n• Common validation issues\n• Processing performance',
  'Bulk operations': 'Bulk Operations Available:\n\n📤 Bulk Import\n• Upload multiple projects at once\n• Automatic validation\n• Error reporting per row\n\n🔄 Bulk Update\n• Modify existing projects\n• Match by Project ID\n• Track changes\n\n🗑️ Bulk Archive\n• Archive completed projects\n• Maintain audit trail',
  
  // Default action responses
  'Tell me more': 'Additional AOP Upload Features:\n\n🔍 Smart Validation\n• Real-time format checking\n• Data integrity validation\n• Dependency verification\n\n📊 Import Analytics\n• Success/failure rates\n• Common error patterns\n• Performance metrics\n\n🔐 Security\n• Encrypted file transfer\n• Audit logging\n• Role-based access',
  'Show details': 'Detailed Upload Process:\n\n1️⃣ File Selection\n• Drag & drop or browse\n• Instant format detection\n\n2️⃣ Validation\n• Structure check\n• Data type validation\n• Business rule check\n\n3️⃣ Preview\n• See parsed data\n• Review warnings\n• Confirm import\n\n4️⃣ Processing\n• Background import\n• Progress tracking\n• Email notification',
  'What else can you do?': 'I can help you with:\n\n📁 File Management\n• Format conversion\n• Data cleansing tips\n• Template customization\n\n🔍 Validation Support\n• Pre-upload checks\n• Error resolution\n• Data mapping\n\n📊 Import Operations\n• Scheduled imports\n• Incremental updates\n• Rollback procedures\n\n💡 Best Practices\n• Data preparation\n• Quality assurance\n• Performance optimization',
  
  // Keyword matches
  'upload': 'To upload your AOP file:\n\n1. Click the upload button or drag your file\n2. Supported formats: Excel, CSV, JSON\n3. Maximum size: 50MB\n4. Wait for validation to complete\n5. Review any warnings before confirming\n\nNeed help preparing your file?',
  'format': 'AOP files must follow the standard format with these required fields:\n• Project ID (unique)\n• Project Name\n• Department\n• Budget Amount\n• Start Date\n• End Date\n• Status\n\nWould you like to download a template?',
  'error': 'If you encounter errors during upload:\n\n1. Check the error message details\n2. Verify your file format\n3. Ensure all required columns exist\n4. Validate data types match requirements\n5. Try uploading a smaller test file first\n\nI can help troubleshoot specific errors!',
  'help': 'I can assist you with:\n• File format requirements\n• Upload process guidance\n• Error troubleshooting\n• Data validation rules\n• Best practices for AOP imports\n\nWhat do you need help with?'
};

export default function IntegratedAssistantFlow() {
  return (
    <IntegratedAssistant
      apiUrl="/api/chat/upload"
      placeholder="Ask about file upload, formats, or validation..."
      gradient="from-blue-500 to-blue-600"
      flowOptions={uploadFlowOptions}
      showInitialActions={true}
      useMockData={true}
      mockResponses={uploadMockResponses}
      pageContext="upload"
    />
  );
}