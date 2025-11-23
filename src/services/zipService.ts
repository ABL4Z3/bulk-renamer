/**
 * Zip service for creating and downloading zip archives
 */

import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { RenamedFile } from '../types';

/**
 * Creates a zip archive containing renamed files
 * Maintains binary file integrity by using the original File objects
 * 
 * @param renamedFiles - Array of files with their new names
 * @returns Promise that resolves to a Blob containing the zip archive
 * @throws Error if zip creation fails
 */
export async function createZipArchive(renamedFiles: RenamedFile[]): Promise<Blob> {
  const zip = new JSZip();

  // Add each file to the zip with its new filename
  for (const renamedFile of renamedFiles) {
    const { originalFile, newFilename } = renamedFile;
    
    // Add the original File object to maintain binary integrity
    // JSZip will handle reading the file content properly
    zip.file(newFilename, originalFile.file);
  }

  // Generate the zip archive as a Blob
  try {
    const blob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: {
        level: 6, // Balanced compression level (0-9)
      },
    });
    
    return blob;
  } catch (error) {
    throw new Error(`Failed to create zip archive: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Downloads a zip archive to the user's computer
 * Triggers a browser download with the specified filename
 * 
 * @param blob - The zip archive Blob to download
 * @param filename - The name for the downloaded file (default: 'renamed-files.zip')
 */
export function downloadZip(blob: Blob, filename: string = 'renamed-files.zip'): void {
  // Use file-saver to trigger the download
  saveAs(blob, filename);
}
