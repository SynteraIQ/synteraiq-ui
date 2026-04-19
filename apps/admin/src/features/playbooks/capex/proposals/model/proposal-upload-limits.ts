/**
 * Per-file size cap for proposal uploads (Smart Autofill + attachments).
 * Keep in line with synteraiq-engine AttachmentService / MAX_ATTACHMENT_SIZE (default 100MB).
 */
export const PROPOSAL_MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
