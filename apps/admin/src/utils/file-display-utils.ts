/**
 * Formats file size from bytes to a human-readable format
 * @param bytes - File size in bytes
 * @param decimals - Number of decimal places to show (default: 1)
 * @returns Formatted file size string (e.g., "2.5 MB", "1.2 GB")
 */
export function formatFileSize(bytes: number | undefined, decimals: number = 1): string {
  if (bytes === undefined || bytes === null || bytes === 0) {
    return '0 B';
  }

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Formats file type by removing dots and converting to uppercase
 * @param fileType - File type with or without dot (e.g., ".pdf" or "pdf")
 * @returns Formatted file type (e.g., "PDF")
 */
export function formatFileType(fileType: string | undefined): string {
  if (!fileType) return '';

  return fileType.replace('.', '').toUpperCase();
}

/**
 * Gets a display-friendly file extension from a filename or path
 * @param filename - The filename or path
 * @returns File extension without dot, uppercase (e.g., "PDF")
 */
export function getFileExtension(filename: string | undefined): string {
  if (!filename) return '';

  const extension = filename.split('.').pop();
  return extension ? extension.toUpperCase() : '';
}

/**
 * Formats page count for display
 * @param pageCount - Number of pages
 * @returns Formatted page count string (e.g., "5 pages", "1 page")
 */
export function formatPageCount(pageCount: number | undefined): string {
  if (!pageCount || pageCount <= 0) return '';

  return pageCount === 1 ? '1 page' : `${pageCount} pages`;
}