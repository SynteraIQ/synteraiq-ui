'use client';

import { useFetchAOPUploadHistory } from "@/src/features/aop/api/useFetchAOPUploadHistory";
import { Badge, Button, Card } from "@synteraiq/design-system";
import {
  AlertTriangle,
  Calendar,
  Clock,
  Download,
  Edit,
  Eye,
  FileSpreadsheet
} from 'lucide-react';


export function AopUploadHistoryComponent() {

  const { data: aopFiles } = useFetchAOPUploadHistory();

  return (
    <div>the return bellow is commented because we need to create the types for the fetch above</div>
  )
  // return (
  //   <Card>
  //     <div className="p-6">
  //       <h2 className="text-lg font-semibold mb-4">Uploaded AOPs</h2>

  //       <div className="space-y-3">
  //         {aopFiles?.length === 0 && (
  //           <p>No AOP files uploaded yet.</p>
  //         )}

  //         {aopFiles?.map((file) => (
  //           <div
  //             key={file.id}
  //             className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
  //           >
  //             <div className="flex items-start justify-between">
  //               <div className="flex items-start gap-3">
  //                 <FileSpreadsheet className="h-10 w-10 text-purple-600 mt-1" />
  //                 <div>
  //                   <div className="flex items-center gap-2 mb-1">
  //                     <h3 className="font-medium">{file.fileName}</h3>
  //                     <Badge >
  //                       <span className="flex items-center gap-1">
  //                         {file.status}
  //                       </span>
  //                     </Badge>
  //                     {file.version > 1 && (
  //                       <Badge variant="outline" className="text-xs">
  //                         v{file.version}
  //                       </Badge>
  //                     )}
  //                   </div>

  //                   <div className="flex items-center gap-4 text-xs text-muted-foreground">
  //                     <span className="flex items-center gap-1">
  //                       <Calendar className="h-3 w-3" />
  //                       {file.fiscalYear}
  //                     </span>
  //                     <span className="flex items-center gap-1">
  //                       <Clock className="h-3 w-3" />
  //                       {file.uploadDate}
  //                     </span>
  //                     <span>{file.size}</span>
  //                     <span>by {file.uploadedBy}</span>
  //                   </div>

  //                   {file.projectCount && (
  //                     <div className="flex items-center gap-4 mt-2">
  //                       <Badge variant="secondary" className="text-xs">
  //                         {file.projectCount} Projects
  //                       </Badge>
  //                       <Badge variant="secondary" className="text-xs">
  //                         Total: {file.totalBudget}
  //                       </Badge>
  //                       {file.departments && (
  //                         <span className="text-xs text-muted-foreground">
  //                           {file.departments.join(', ')}
  //                         </span>
  //                       )}
  //                     </div>
  //                   )}

  //                   {file.errors && file.errors.length > 0 && (
  //                     <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-950/30 rounded flex items-center gap-2">
  //                       <AlertTriangle className="h-3 w-3 text-yellow-600" />
  //                       <span className="text-xs text-yellow-700 dark:text-yellow-400">
  //                         {file.errors.length} validation warning{file.errors.length > 1 ? 's' : ''}
  //                       </span>
  //                     </div>
  //                   )}
  //                 </div>
  //               </div>

  //               <div className="flex gap-2">
  //                 <Button variant="ghost" size="sm">
  //                   <Eye className="h-4 w-4" />
  //                 </Button>
  //                 <Button variant="ghost" size="sm">
  //                   <Download className="h-4 w-4" />
  //                 </Button>
  //                 {file.status === 'active' && (
  //                   <Button variant="ghost" size="sm">
  //                     <Edit className="h-4 w-4" />
  //                   </Button>
  //                 )}
  //               </div>
  //             </div>
  //           </div>
  //         ))}
  //       </div>
  //     </div>
  //   </Card>

  // );
} 