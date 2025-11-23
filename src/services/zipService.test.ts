/**
 * Tests for zip service
 */

import { describe, it, expect } from 'vitest';
import { createZipArchive } from './zipService';
import type { RenamedFile, UploadedFile } from '../types';

describe('zipService', () => {
  describe('createZipArchive', () => {
    it('should create a zip archive with renamed files', async () => {
      // Create mock files
      const file1 = new File(['content1'], 'original1.txt', { type: 'text/plain' });
      const file2 = new File(['content2'], 'original2.txt', { type: 'text/plain' });

      const uploadedFile1: UploadedFile = {
        id: '1',
        file: file1,
        originalName: 'original1.txt',
        extension: '.txt',
        size: file1.size,
        type: file1.type,
        order: 0,
      };

      const uploadedFile2: UploadedFile = {
        id: '2',
        file: file2,
        originalName: 'original2.txt',
        extension: '.txt',
        size: file2.size,
        type: file2.type,
        order: 1,
      };

      const renamedFiles: RenamedFile[] = [
        {
          originalFile: uploadedFile1,
          newName: 'renamed1',
          newFilename: 'renamed1.txt',
          hasConflict: false,
        },
        {
          originalFile: uploadedFile2,
          newName: 'renamed2',
          newFilename: 'renamed2.txt',
          hasConflict: false,
        },
      ];

      // Create zip archive
      const blob = await createZipArchive(renamedFiles);

      // Verify the blob is created
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('application/zip');
      expect(blob.size).toBeGreaterThan(0);
    });

    it('should handle empty file list', async () => {
      const renamedFiles: RenamedFile[] = [];

      const blob = await createZipArchive(renamedFiles);

      // Should still create a valid (empty) zip
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('application/zip');
    });

    it('should maintain binary file integrity', async () => {
      // Create a file with binary content
      const binaryData = new Uint8Array([0x89, 0x50, 0x4E, 0x47]); // PNG header
      const file = new File([binaryData], 'image.png', { type: 'image/png' });

      const uploadedFile: UploadedFile = {
        id: '1',
        file: file,
        originalName: 'image.png',
        extension: '.png',
        size: file.size,
        type: file.type,
        order: 0,
      };

      const renamedFiles: RenamedFile[] = [
        {
          originalFile: uploadedFile,
          newName: 'renamed-image',
          newFilename: 'renamed-image.png',
          hasConflict: false,
        },
      ];

      const blob = await createZipArchive(renamedFiles);

      // Verify zip was created successfully
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.size).toBeGreaterThan(0);
    });

    /**
     * Feature: bulk-file-renamer, Property 10: Zip archive integrity
     * Validates: Requirements 6.1, 6.2, 8.4
     * 
     * Property: For any collection of files with their renamed filenames,
     * creating a zip archive should preserve the binary integrity of all files.
     * When the zip is extracted, each file's content should exactly match the
     * original file's content, byte-for-byte.
     */
    it('property: Zip archive maintains binary integrity for all files', async () => {
      const fc = await import('fast-check');
      const JSZip = (await import('jszip')).default;

      // Generator for file content (as Uint8Array for binary data)
      const binaryContentArb = fc.uint8Array({ minLength: 0, maxLength: 1000 });

      // Generator for valid filename strings
      const filenameCharArb = fc.oneof(
        fc.constantFrom('_', '-'),
        fc.integer({ min: 48, max: 57 }).map(n => String.fromCharCode(n)), // 0-9
        fc.integer({ min: 65, max: 90 }).map(n => String.fromCharCode(n)), // A-Z
        fc.integer({ min: 97, max: 122 }).map(n => String.fromCharCode(n)) // a-z
      );

      const filenameArb = fc.array(filenameCharArb, { minLength: 1, maxLength: 30 })
        .map(chars => chars.join(''))
        .filter(s => s.length > 0);

      // Generator for file extensions
      const extensionArb = fc.oneof(
        fc.constant('.txt'),
        fc.constant('.jpg'),
        fc.constant('.png'),
        fc.constant('.pdf'),
        fc.constant('.zip'),
        fc.constant('.mp4'),
        fc.constant('.doc'),
        fc.constant('')
      );

      // Generator for MIME types
      const mimeTypeArb = fc.oneof(
        fc.constant('text/plain'),
        fc.constant('image/jpeg'),
        fc.constant('image/png'),
        fc.constant('application/pdf'),
        fc.constant('application/zip'),
        fc.constant('video/mp4'),
        fc.constant('application/octet-stream')
      );

      // Generator for a single file with metadata
      const fileWithMetadataArb = fc.record({
        content: binaryContentArb,
        originalName: filenameArb,
        extension: extensionArb,
        newName: filenameArb,
        mimeType: mimeTypeArb,
        order: fc.integer({ min: 0, max: 100 })
      });

      // Generator for an array of files (1 to 10 files)
      const filesArrayArb = fc.array(fileWithMetadataArb, { minLength: 1, maxLength: 10 });

      await fc.assert(
        fc.asyncProperty(filesArrayArb, async (filesMetadata) => {
          // Create RenamedFile array from generated metadata
          const renamedFiles: RenamedFile[] = filesMetadata.map((meta, index) => {
            const fullOriginalName = meta.originalName + meta.extension;
            const fullNewName = meta.newName + meta.extension;
            
            // Create File object with binary content
            const file = new File([meta.content], fullOriginalName, { type: meta.mimeType });

            const uploadedFile: UploadedFile = {
              id: `file-${index}`,
              file: file,
              originalName: fullOriginalName,
              extension: meta.extension,
              size: file.size,
              type: meta.mimeType,
              order: meta.order,
            };

            return {
              originalFile: uploadedFile,
              newName: meta.newName,
              newFilename: fullNewName,
              hasConflict: false,
            };
          });

          // Create zip archive
          const zipBlob = await createZipArchive(renamedFiles);

          // Property 1: Zip blob should be created successfully
          expect(zipBlob).toBeInstanceOf(Blob);
          expect(zipBlob.type).toBe('application/zip');

          // Property 2: Zip should not be empty (unless all files are empty)
          const totalSize = filesMetadata.reduce((sum, meta) => sum + meta.content.length, 0);
          if (totalSize > 0 || filesMetadata.length > 0) {
            expect(zipBlob.size).toBeGreaterThan(0);
          }

          // Property 3: Extract zip and verify binary integrity
          const zip = new JSZip();
          const loadedZip = await zip.loadAsync(zipBlob);

          // Property 4: Zip should contain exactly the same number of files
          const zipFileNames = Object.keys(loadedZip.files);
          expect(zipFileNames.length).toBe(renamedFiles.length);

          // Property 5: Each file should be present with correct name and content
          for (let i = 0; i < renamedFiles.length; i++) {
            const renamedFile = renamedFiles[i];
            const expectedContent = filesMetadata[i].content;

            // Check file exists in zip
            const zipFile = loadedZip.files[renamedFile.newFilename];
            expect(zipFile).toBeDefined();

            // Extract file content as Uint8Array
            const extractedContent = await zipFile.async('uint8array');

            // Property 6: Binary content should match exactly (byte-for-byte)
            expect(extractedContent.length).toBe(expectedContent.length);
            
            // Compare byte-by-byte
            for (let j = 0; j < expectedContent.length; j++) {
              expect(extractedContent[j]).toBe(expectedContent[j]);
            }

            // Alternative: Compare as arrays
            expect(Array.from(extractedContent)).toEqual(Array.from(expectedContent));
          }
        }),
        { numRuns: 100 }
      );
    });
  });
});
