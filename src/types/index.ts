/**
 * Represents a file uploaded by the user
 */
export interface UploadedFile {
  /** Unique identifier for the file */
  id: string;
  /** Original File object from the browser */
  file: File;
  /** Original filename */
  originalName: string;
  /** File extension (including the dot, e.g., '.jpg') */
  extension: string;
  /** File size in bytes */
  size: number;
  /** MIME type of the file */
  type: string;
  /** Optional thumbnail URL for image files */
  thumbnailUrl?: string;
  /** Position in the list (for ordering) */
  order: number;
}

/**
 * Case transformation options for filenames
 */
export type CaseTransform = 'none' | 'kebab-case' | 'camelCase' | 'snake_case';

/**
 * Configuration for the naming pattern
 */
export interface NamingConfig {
  /** Pattern string with placeholders like {Name} and {Number} */
  pattern: string;
  /** Case transformation to apply to the filename */
  caseTransform: CaseTransform;
  /** Starting number for {Number} placeholder */
  startNumber: number;
  /** Number of digits for padding (e.g., 3 -> 001, 002, 003) */
  numberPadding: number;
}

/**
 * Represents a file with its new name after applying the naming pattern
 */
export interface RenamedFile {
  /** Reference to the original uploaded file */
  originalFile: UploadedFile;
  /** New filename (without extension) */
  newName: string;
  /** Complete new filename (with extension) */
  newFilename: string;
  /** Whether this filename conflicts with another file */
  hasConflict: boolean;
}
