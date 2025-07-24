import React, { useState } from "react";


export interface Attachment {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  file: File;
}

interface AttachmentsComponentProps {
  attachments: Attachment[] | undefined;
  setAttachments: (attachments: Attachment[]) => void;
}

export const AttachmentsComponent = ({ attachments, setAttachments }: AttachmentsComponentProps) => {

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const fileData = files.map((file: File) => ({
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      file: file
    }));

    setAttachments(fileData);
  };

  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">
        Attachments
      </label>
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
        <input
          type="file"
          multiple
          onChange={handleOnChange}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="text-gray-600">
            <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-xs mt-2">Click to upload files or drag and drop</p>
            <p className="text-xs text-gray-500">PDF, DOC, XLSX, JPG, PNG up to 25MB</p>
          </div>
        </label>
      </div>
      {attachments && attachments.length > 0 && (
        <div className="mt-2">
          <p className="text-xs text-gray-600 mb-1">Selected files:</p>
          <ul className="text-xs text-gray-500">
            {attachments.map((file, index) => (
              <li key={index}>• {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
};