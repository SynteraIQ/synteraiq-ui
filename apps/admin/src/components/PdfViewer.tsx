"use client";

import { Button } from '@synteraiq/design-system';

type Props = {
  fileUrl: string;
};

export default function PdfViewer({ fileUrl }: Props) {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "1rem" }}>
      <div style={{ marginBottom: "1rem", textAlign: "center" }}>
        <Button 
          onClick={() => window.open(fileUrl, '_blank')}
          variant="outline"
          size="sm"
        >
          Open PDF in New Tab
        </Button>
      </div>
      <iframe
        src={fileUrl}
        style={{
          width: '100%',
          height: '600px',
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}
        title="PDF Document"
      />
    </div>
  );
}