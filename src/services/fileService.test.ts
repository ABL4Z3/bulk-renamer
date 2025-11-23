import { describe, it, expect } from 'vitest';
import { createUploadedFile, validateFiles, detectNamingConflicts } from './fileService';
import type { UploadedFile } from '../types';
import * as fc from 'fast-check';

describe('fileService', () => {
  describe('createUploadedFile', () => {
    it('should create an UploadedFile from a File object', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const result = createUploadedFile(file, 0);

      expect(result.id).toBeDefined();
      expect(result.file).toBe(file);
      expect(result.originalName).toBe('test.txt');
      expect(result.extension).toBe('.txt');
      expect(result.size).toBe(7);
      expect(result.type).toBe('text/plain');
      expect(result.order).toBe(0);
    });

    it('should extract extension correctly', () => {
      const file1 = new File([''], 'photo.jpg', { type: 'image/jpeg' });
      const result1 = createUploadedFile(file1, 0);
      expect(result1.extension).toBe('.jpg');

      const file2 = new File([''], 'archive.tar.gz', { type: 'application/gzip' });
      const result2 = createUploadedFile(file2, 0);
      expect(result2.extension).toBe('.gz');

      const file3 = new File([''], 'README', { type: 'text/plain' });
      const result3 = createUploadedFile(file3, 0);
      expect(result3.extension).toBe('');
    });

    it('should generate unique IDs', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const result1 = createUploadedFile(file, 0);
      const result2 = createUploadedFile(file, 0);

      expect(result1.id).not.toBe(result2.id);
    });

    /**
     * Feature: bulk-file-renamer, Property 1: File upload acceptance
     * Validates: Requirements 1.2, 8.1
     * 
     * Property: For any valid File object with any filename, size, and type,
     * the createUploadedFile function should successfully create an UploadedFile
     * that preserves all file metadata and generates a unique ID.
     */
    it('property: File upload acceptance for all valid files', () => {
      // Generator for valid filename strings (alphanumeric, spaces, underscores, hyphens, dots)
      const filenameCharArb = fc.oneof(
        fc.constantFrom(' ', '_', '-', '.'),
        fc.integer({ min: 48, max: 57 }).map(n => String.fromCharCode(n)), // 0-9
        fc.integer({ min: 65, max: 90 }).map(n => String.fromCharCode(n)), // A-Z
        fc.integer({ min: 97, max: 122 }).map(n => String.fromCharCode(n)) // a-z
      );
      
      const filenameArb = fc.array(filenameCharArb, { minLength: 1, maxLength: 50 })
        .map(chars => chars.join(''))
        .filter(s => s.trim().length > 0);

      // Generator for file extensions
      const extensionArb = fc.oneof(
        fc.constant(''),
        fc.string({ minLength: 2, maxLength: 5 })
          .filter(s => /^[a-z0-9]+$/i.test(s))
          .map(s => '.' + s)
      );

      // Generator for MIME types
      const mimeTypeArb = fc.oneof(
        fc.constant('text/plain'),
        fc.constant('image/jpeg'),
        fc.constant('image/png'),
        fc.constant('image/gif'),
        fc.constant('application/pdf'),
        fc.constant('application/zip'),
        fc.constant('video/mp4'),
        fc.constant('audio/mpeg'),
        fc.constant('application/octet-stream'),
        fc.constant('') // Empty MIME type
      );

      // Generator for file content (as string)
      const contentArb = fc.string({ minLength: 0, maxLength: 1000 });

      // Generator for order
      const orderArb = fc.integer({ min: 0, max: 1000 });

      fc.assert(
        fc.property(
          filenameArb,
          extensionArb,
          mimeTypeArb,
          contentArb,
          orderArb,
          (baseFilename, extension, mimeType, content, order) => {
            // Construct full filename
            const fullFilename = baseFilename + extension;
            
            // Create a File object
            const file = new File([content], fullFilename, { type: mimeType });
            
            // Call createUploadedFile
            const result = createUploadedFile(file, order);
            
            // Property 1: Result should have a unique ID
            expect(result.id).toBeDefined();
            expect(typeof result.id).toBe('string');
            expect(result.id.length).toBeGreaterThan(0);
            
            // Property 2: Result should preserve the original File object
            expect(result.file).toBe(file);
            
            // Property 3: Result should preserve the original filename
            expect(result.originalName).toBe(fullFilename);
            
            // Property 4: Result should preserve the file size
            expect(result.size).toBe(file.size);
            
            // Property 5: Result should preserve the MIME type
            expect(result.type).toBe(mimeType);
            
            // Property 6: Result should preserve the order
            expect(result.order).toBe(order);
            
            // Property 7: Extension should be correctly extracted
            // The implementation extracts extension if lastDotIndex > 0
            // This matches the behavior in createUploadedFile
            const lastDotIndex = fullFilename.lastIndexOf('.');
            if (lastDotIndex > 0) {
              expect(result.extension).toBe(fullFilename.substring(lastDotIndex));
            } else {
              expect(result.extension).toBe('');
            }
            
            // Property 8: The UploadedFile should be a valid object with all required fields
            expect(result).toHaveProperty('id');
            expect(result).toHaveProperty('file');
            expect(result).toHaveProperty('originalName');
            expect(result).toHaveProperty('extension');
            expect(result).toHaveProperty('size');
            expect(result).toHaveProperty('type');
            expect(result).toHaveProperty('order');
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('validateFiles', () => {
    it('should return true for non-empty file list', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const uploadedFile = createUploadedFile(file, 0);
      
      expect(validateFiles([uploadedFile])).toBe(true);
    });

    it('should return false for empty file list', () => {
      expect(validateFiles([])).toBe(false);
    });

    /**
     * Feature: bulk-file-renamer, Property 13: Empty input validation
     * Validates: Requirements 1.5, 3.5
     * 
     * Property: For any file list, validateFiles should return false if and only if
     * the list is empty. This ensures the system properly rejects empty inputs and
     * prevents operations on empty file lists.
     */
    it('property: Empty input validation for all file lists', () => {
      // Generator for valid File objects
      const fileArb = fc.record({
        name: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
        content: fc.string({ minLength: 0, maxLength: 100 }),
        type: fc.oneof(
          fc.constant('text/plain'),
          fc.constant('image/jpeg'),
          fc.constant('application/pdf'),
          fc.constant('')
        )
      }).map(({ name, content, type }) => new File([content], name, { type }));

      // Generator for arrays of UploadedFile objects
      const uploadedFilesArb = fc.array(fileArb, { minLength: 0, maxLength: 20 })
        .map((files) => files.map((file, i) => createUploadedFile(file, i)));

      fc.assert(
        fc.property(uploadedFilesArb, (files: UploadedFile[]) => {
          const result = validateFiles(files);
          
          // Property 1: validateFiles returns false if and only if the list is empty
          if (files.length === 0) {
            expect(result).toBe(false);
          } else {
            expect(result).toBe(true);
          }
          
          // Property 2: Empty list always returns false
          expect(validateFiles([])).toBe(false);
          
          // Property 3: Non-empty list always returns true
          if (files.length > 0) {
            expect(result).toBe(true);
          }
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('detectNamingConflicts', () => {
    it('should detect duplicate filenames', () => {
      const filenames = ['file1.txt', 'file2.txt', 'file1.txt', 'file3.txt'];
      const conflicts = detectNamingConflicts(filenames);
      
      expect(conflicts).toContain('file1.txt');
      expect(conflicts).not.toContain('file2.txt');
      expect(conflicts).not.toContain('file3.txt');
    });

    it('should return empty array when no conflicts', () => {
      const filenames = ['file1.txt', 'file2.txt', 'file3.txt'];
      const conflicts = detectNamingConflicts(filenames);
      
      expect(conflicts).toEqual([]);
    });

    it('should handle multiple conflicts', () => {
      const filenames = ['a.txt', 'b.txt', 'a.txt', 'b.txt', 'c.txt'];
      const conflicts = detectNamingConflicts(filenames);
      
      expect(conflicts).toContain('a.txt');
      expect(conflicts).toContain('b.txt');
      expect(conflicts).not.toContain('c.txt');
    });

    /**
     * Feature: bulk-file-renamer, Property 14: Naming conflict detection
     * Validates: Requirements 6.4
     * 
     * Property: For any array of filenames, the detectNamingConflicts function
     * should return exactly those filenames that appear more than once in the array.
     * A filename is in the conflicts array if and only if it appears multiple times
     * in the input array.
     */
    it('property: Naming conflict detection for all filename arrays', () => {
      // Generator for valid filename strings
      const filenameArb = fc.string({ minLength: 1, maxLength: 30 })
        .filter(s => s.trim().length > 0);

      // Generator for arrays of filenames
      const filenamesArrayArb = fc.array(filenameArb, { minLength: 0, maxLength: 50 });

      fc.assert(
        fc.property(filenamesArrayArb, (filenames) => {
          // Call detectNamingConflicts
          const conflicts = detectNamingConflicts(filenames);
          
          // Count occurrences of each filename manually
          const counts = new Map<string, number>();
          for (const filename of filenames) {
            counts.set(filename, (counts.get(filename) || 0) + 1);
          }
          
          // Property 1: Every filename in conflicts should appear more than once in input
          for (const conflict of conflicts) {
            const count = counts.get(conflict) || 0;
            expect(count).toBeGreaterThan(1);
          }
          
          // Property 2: Every filename that appears more than once should be in conflicts
          for (const [filename, count] of counts.entries()) {
            if (count > 1) {
              expect(conflicts).toContain(filename);
            }
          }
          
          // Property 3: Every filename that appears exactly once should NOT be in conflicts
          for (const [filename, count] of counts.entries()) {
            if (count === 1) {
              expect(conflicts).not.toContain(filename);
            }
          }
          
          // Property 4: Conflicts array should not contain duplicates
          const uniqueConflicts = new Set(conflicts);
          expect(conflicts.length).toBe(uniqueConflicts.size);
          
          // Property 5: If input has no duplicates, conflicts should be empty
          const uniqueFilenames = new Set(filenames);
          if (uniqueFilenames.size === filenames.length) {
            expect(conflicts).toEqual([]);
          }
        }),
        { numRuns: 100 }
      );
    });
  });
});
