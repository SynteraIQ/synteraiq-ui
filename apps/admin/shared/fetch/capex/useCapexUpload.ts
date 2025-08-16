// @apps/admin/shared/fetch/useCapexUpload.ts
import { useMutation } from '@tanstack/react-query';
import { env } from '@/config/env';
import { getToken } from '../../../lib/api'; // uses your existing auth util
import { chatAPI, type ChatTurnResponse } from './useCapexChat';

/**
 * Presign response can be either:
 * - PUT style:   { putUrl: string }
 * - POST style:  { url: string, fields: Record<string, string> }  // S3 POST policy
 */
type PresignPut = { putUrl: string };
type PresignPost = { url: string; fields: Record<string, string> };
type PresignResponse = PresignPut | PresignPost;

type PresignArgs = {
  filename: string;
  mime: string;
  proposal_id?: string; // optional, if your API expects it
};

async function presignUpload(args: PresignArgs): Promise<PresignResponse> {
  const token = await getToken();
  const res = await fetch(`${env.API_URL}/files/presign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      filename: args.filename,
      mime: args.mime || 'application/octet-stream',
      proposal_id: args.proposal_id,
    }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`presign ${res.status}`);
  return res.json();
}

/** XHR PUT with progress */
function xhrPut(url: string, file: File, onProgress?: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`PUT ${xhr.status}`)));
    xhr.onerror = () => reject(new Error('PUT network error'));
    xhr.send(file);
  });
}

/** XHR multipart/form-data POST with progress (S3 POST policy) */
function xhrPostForm(url: string, fields: Record<string, string>, file: File, onProgress?: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    Object.entries(fields).forEach(([k, v]) => form.append(k, v));
    form.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`POST ${xhr.status}`)));
    xhr.onerror = () => reject(new Error('POST network error'));
    xhr.send(form);
  });
}

/** Infer doc flags from filenames and (optionally) limit to required docs set */
function inferDocFlags(fileNames: string[], required?: string[]): Record<string, boolean> {
  const lowerNames = fileNames.map((n) => n.toLowerCase());
  const flags: Record<string, boolean> = {
    business_case: false,
    quote: false,
    roi_model: false,
  };
  for (const name of lowerNames) {
    if (name.includes('business') || name.includes('case')) flags.business_case = true;
    if (name.includes('quote') || name.includes('vendor')) flags.quote = true;
    if (name.includes('roi')) flags.roi_model = true;
  }
  // If server specified required docs, restrict to that set
  if (required && required.length) {
    const restricted: Record<string, boolean> = {};
    for (const k of required) restricted[k] = !!flags[k];
    return restricted;
  }
  return flags;
}

/** Upload a single file via presign (supports PUT or POST form) */
async function uploadOne({
  file,
  proposalId,
  onProgress,
}: {
  file: File;
  proposalId?: string;
  onProgress?: (pct: number) => void;
}) {
  const presigned = await presignUpload({ filename: file.name, mime: file.type, proposal_id: proposalId });

  if ('putUrl' in presigned) {
    await xhrPut(presigned.putUrl, file, onProgress);
  } else if ('url' in presigned && 'fields' in presigned) {
    await xhrPostForm(presigned.url, presigned.fields, file, onProgress);
  } else {
    throw new Error('Unknown presign response shape');
  }
  return { filename: file.name };
}

// Mock mode flag - same as in useCapexChat.ts
const USE_MOCK = true;

/** Mock upload simulation */
async function mockUploadOne(file: File, onProgress?: (pct: number) => void): Promise<{ filename: string }> {
  // Simulate upload progress
  for (let i = 0; i <= 100; i += 20) {
    await new Promise(resolve => setTimeout(resolve, 200));
    onProgress?.(i);
  }
  return { filename: file.name };
}

/** Public hook: upload N files then notify /chat with upload_complete */
export function useCapexUpload() {
  return useMutation({
    mutationFn: async ({
      session_id,
      proposal_id,
      files,
      required_docs,
      onFileProgress,
    }: {
      session_id: string;
      proposal_id?: string;
      files: File[] | FileList;
      required_docs?: string[]; // from request_upload directive (if you want stricter gating)
      onFileProgress?: (name: string, pct: number) => void;
    }): Promise<ChatTurnResponse> => {
      const arr = Array.from(files as File[]);
      
      if (USE_MOCK) {
        // Mock upload simulation
        for (const f of arr) {
          await mockUploadOne(f, (pct) => onFileProgress?.(f.name, pct));
        }
      } else {
        // Real upload
        for (const f of arr) {
          await uploadOne({
            file: f,
            proposalId: proposal_id,
            onProgress: (pct) => onFileProgress?.(f.name, pct),
          });
        }
      }

      const docs = inferDocFlags(
        arr.map((f) => f.name),
        required_docs,
      );

      // Tell /chat to proceed (server will run autofill and return suggestions)
      return chatAPI.turn({
        session_id,
        ui_action: { type: 'upload_complete', payload: { docs } },
      });
    },
  });
}
