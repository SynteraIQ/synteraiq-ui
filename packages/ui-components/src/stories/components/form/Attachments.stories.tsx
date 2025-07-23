import React, { useState } from "react";
import { AttachmentsComponent, Attachment } from "@/components/form/Attachments";

export default {
  title: "Form/AttachmentsComponent",
  component: AttachmentsComponent,
};

export const Default = () => {
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  return (
    <div style={{ maxWidth: 400 }}>
      <AttachmentsComponent attachments={attachments} setAttachments={setAttachments} />
    </div>
  );
};
