/**
 * File service for file operations and validation
 */

import type { UploadedFile } from '../types';

/**
 * Converts a browser File object to an UploadedFile
 * Generates a unique ID and extracts file metadata
 * Note: Thumbnails are not generated here for performance - they are lazy loaded when needed
 * 
 * @param file - The browser File object
 * @param order - The position in the file list
 * @returns An UploadedFile object with metadata
 */
export function createUploadedFile(file: File, order: number): UploadedFile {
  // Generate a unique ID using timestamp and random number
  const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  
  // Extract the file extension
  const lastDotIndex = file.name.lastIndexOf('.');
  const extension = lastDotIndex > 0 ? file.name.substring(lastDotIndex) : '';
  
  return {
    id,
    file,
    originalName: file.name,
    extension,
    size: file.size,
    type: file.type,
    order,
    // thumbnailUrl is undefined initially - will be lazy loaded
  };
}

/**
 * Validates that a file list is not empty
 * 
 * @param files - Array of uploaded files
 * @returns true if the list has at least one file, false otherwise
 */
export function validateFiles(files: UploadedFile[]): boolean {
  return files.length > 0;
}

/**
 * Detects naming conflicts in a list of filenames
 * Returns an array of filenames that appear more than once
 * 
 * @param filenames - Array of filenames to check
 * @returns Array of duplicate filenames
 */
export function detectNamingConflicts(filenames: string[]): string[] {
  const counts = new Map<string, number>();
  
  // Count occurrences of each filename
  for (const filename of filenames) {
    counts.set(filename, (counts.get(filename) || 0) + 1);
  }
  
  // Return filenames that appear more than once
  const conflicts: string[] = [];
  for (const [filename, count] of counts.entries()) {
    if (count > 1) {
      conflicts.push(filename);
    }
  }
  
  return conflicts;
}

/**
 * Generates a thumbnail URL for image files
 * Uses canvas to create a scaled-down version of the image
 * 
 * @param file - The image file to generate a thumbnail for
 * @param maxWidth - Maximum width of the thumbnail (default: 100)
 * @param maxHeight - Maximum height of the thumbnail (default: 100)
 * @returns Promise that resolves to a data URL of the thumbnail, or undefined if generation fails
 */
export async function generateThumbnail(
  file: File,
  maxWidth: number = 100,
  maxHeight: number = 100
): Promise<string | undefined> {
  // Only generate thumbnails for image files
  if (!file.type.startsWith('image/')) {
    return undefined;
  }
  
  return new Promise((resolve) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        // Calculate scaled dimensions while maintaining aspect ratio
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }
        
        // Create canvas and draw scaled image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert canvas to data URL
        try {
          const thumbnailUrl = canvas.toDataURL(file.type);
          resolve(thumbnailUrl);
        } catch (error) {
          resolve(undefined);
        }
      };
      
      img.onerror = () => {
        resolve(undefined);
      };
      
      if (e.target?.result) {
        img.src = e.target.result as string;
      } else {
        resolve(undefined);
      }
    };
    
    reader.onerror = () => {
      resolve(undefined);
    };
    
    reader.readAsDataURL(file);
  });
}
