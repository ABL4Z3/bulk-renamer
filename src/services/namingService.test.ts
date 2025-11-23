import { describe, it, expect } from 'vitest';
import { extractExtension, parsePattern, generateFilename } from './namingService';
import * as fc from 'fast-check';

describe('namingService', () => {
  describe('extractExtension', () => {
    it('should extract extension with dot', () => {
      expect(extractExtension('photo.jpg')).toBe('.jpg');
      expect(extractExtension('document.pdf')).toBe('.pdf');
    });

    it('should handle multiple dots', () => {
      expect(extractExtension('archive.tar.gz')).toBe('.gz');
    });

    it('should return empty string for no extension', () => {
      expect(extractExtension('README')).toBe('');
    });

    it('should return empty string for hidden files', () => {
      expect(extractExtension('.gitignore')).toBe('');
    });

    it('should handle edge cases', () => {
      expect(extractExtension('')).toBe('');
      expect(extractExtension('file.')).toBe('');
    });
  });

  describe('parsePattern', () => {
    it('should identify Name placeholder', () => {
      const result = parsePattern('{Name}');
      expect(result.hasNamePlaceholder).toBe(true);
      expect(result.hasNumberPlaceholder).toBe(false);
      expect(result.segments).toEqual(['{Name}']);
    });

    it('should identify Number placeholder', () => {
      const result = parsePattern('{Number}');
      expect(result.hasNamePlaceholder).toBe(false);
      expect(result.hasNumberPlaceholder).toBe(true);
      expect(result.segments).toEqual(['{Number}']);
    });

    it('should parse pattern with both placeholders', () => {
      const result = parsePattern('{Name}_{Number}');
      expect(result.hasNamePlaceholder).toBe(true);
      expect(result.hasNumberPlaceholder).toBe(true);
      expect(result.segments).toEqual(['{Name}', '_', '{Number}']);
    });

    it('should parse pattern with text and placeholders', () => {
      const result = parsePattern('photo_{Number}');
      expect(result.hasNamePlaceholder).toBe(false);
      expect(result.hasNumberPlaceholder).toBe(true);
      expect(result.segments).toEqual(['photo_', '{Number}']);
    });

    it('should handle pattern with no placeholders', () => {
      const result = parsePattern('static_name');
      expect(result.hasNamePlaceholder).toBe(false);
      expect(result.hasNumberPlaceholder).toBe(false);
      expect(result.segments).toEqual(['static_name']);
    });

    it('should handle empty pattern', () => {
      const result = parsePattern('');
      expect(result.hasNamePlaceholder).toBe(false);
      expect(result.hasNumberPlaceholder).toBe(false);
      expect(result.segments).toEqual(['']);
    });
  });

  describe('generateFilename', () => {
    it('should replace Name placeholder', () => {
      const result = generateFilename('{Name}', 'photo', 1, 0, '.jpg');
      expect(result).toBe('photo.jpg');
    });

    it('should replace Number placeholder with padding', () => {
      const result = generateFilename('{Number}', 'photo', 5, 3, '.jpg');
      expect(result).toBe('005.jpg');
    });

    it('should replace both placeholders', () => {
      const result = generateFilename('{Name}_{Number}', 'vacation', 12, 3, '.png');
      expect(result).toBe('vacation_012.png');
    });

    it('should handle pattern with prefix', () => {
      const result = generateFilename('IMG_{Number}', 'photo', 7, 2, '.jpg');
      expect(result).toBe('IMG_07.jpg');
    });

    it('should preserve extension', () => {
      const result = generateFilename('{Name}', 'document', 1, 0, '.pdf');
      expect(result).toBe('document.pdf');
    });

    it('should handle no padding', () => {
      const result = generateFilename('{Number}', 'file', 42, 0, '.txt');
      expect(result).toBe('42.txt');
    });

    it('should handle empty pattern', () => {
      const result = generateFilename('', 'photo', 1, 0, '.jpg');
      expect(result).toBe('.jpg');
    });

    it('should handle empty original name', () => {
      const result = generateFilename('{Name}_{Number}', '', 5, 2, '.txt');
      expect(result).toBe('_05.txt');
    });

    /**
     * Feature: bulk-file-renamer, Property 4: Name placeholder replacement
     * Validates: Requirements 3.1
     * 
     * Property: For any pattern containing {Name} and any valid original filename,
     * the generated filename should contain the original filename in place of {Name}.
     */
    it('property: Name placeholder is correctly replaced with original filename', () => {
      // Generator for valid filename strings (alphanumeric, spaces, underscores, hyphens)
      const filenameCharArb = fc.oneof(
        fc.constantFrom(' ', '_', '-'),
        fc.integer({ min: 48, max: 57 }).map(n => String.fromCharCode(n)), // 0-9
        fc.integer({ min: 65, max: 90 }).map(n => String.fromCharCode(n)), // A-Z
        fc.integer({ min: 97, max: 122 }).map(n => String.fromCharCode(n)) // a-z
      );
      
      const filenameStringArb = fc.array(filenameCharArb, { minLength: 1, maxLength: 30 })
        .map(chars => chars.join(''))
        .filter(s => s.trim().length > 0);

      // Generator for patterns that contain {Name}
      const patternWithNameArb = fc.oneof(
        fc.constant('{Name}'), // Just the name
        fc.tuple(fc.string({ minLength: 0, maxLength: 10 }), fc.string({ minLength: 0, maxLength: 10 }))
          .map(([prefix, suffix]) => `${prefix}{Name}${suffix}`), // Name with prefix/suffix
        fc.constant('{Name}_{Number}'), // Name with number
        fc.constant('{Number}_{Name}'), // Number with name
      );

      // Generator for file extensions
      const extensionArb = fc.oneof(
        fc.constant('.jpg'),
        fc.constant('.png'),
        fc.constant('.pdf'),
        fc.constant('.txt'),
        fc.constant(''),
      );

      // Generator for numbers and padding
      const numberArb = fc.integer({ min: 1, max: 999 });
      const paddingArb = fc.integer({ min: 0, max: 5 });

      fc.assert(
        fc.property(
          patternWithNameArb,
          filenameStringArb,
          numberArb,
          paddingArb,
          extensionArb,
          (pattern, originalName, number, padding, extension) => {
            const result = generateFilename(pattern, originalName, number, padding, extension);
            
            // Property: The result should contain the original filename
            expect(result).toContain(originalName);
            
            // Property: The result should end with the extension
            expect(result.endsWith(extension)).toBe(true);
            
            // Property: If we remove the extension, the remaining part should still contain the original name
            const withoutExtension = result.slice(0, result.length - extension.length);
            expect(withoutExtension).toContain(originalName);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: bulk-file-renamer, Property 5: Number placeholder replacement
     * Validates: Requirements 3.2
     * 
     * Property: For any pattern containing {Number}, any number, and any padding value,
     * the generated filename should contain the correctly padded number in place of {Number}.
     */
    it('property: Number placeholder is correctly replaced with padded number', () => {
      // Generator for valid filename strings
      const filenameStringArb = fc.string({ minLength: 1, maxLength: 20 })
        .filter(s => s.trim().length > 0);

      // Generator for patterns that contain {Number}
      const patternWithNumberArb = fc.oneof(
        fc.constant('{Number}'), // Just the number
        fc.tuple(fc.string({ minLength: 0, maxLength: 10 }), fc.string({ minLength: 0, maxLength: 10 }))
          .map(([prefix, suffix]) => `${prefix}{Number}${suffix}`), // Number with prefix/suffix
        fc.constant('{Name}_{Number}'), // Name with number
        fc.constant('{Number}_{Name}'), // Number with name
        fc.constant('IMG_{Number}'), // Common pattern
      );

      // Generator for file extensions
      const extensionArb = fc.oneof(
        fc.constant('.jpg'),
        fc.constant('.png'),
        fc.constant('.pdf'),
        fc.constant('.txt'),
        fc.constant(''),
      );

      // Generator for numbers (positive integers)
      const numberArb = fc.integer({ min: 1, max: 9999 });
      
      // Generator for padding (0 to 6 digits)
      const paddingArb = fc.integer({ min: 0, max: 6 });

      fc.assert(
        fc.property(
          patternWithNumberArb,
          filenameStringArb,
          numberArb,
          paddingArb,
          extensionArb,
          (pattern, originalName, number, padding, extension) => {
            const result = generateFilename(pattern, originalName, number, padding, extension);
            
            // Calculate the expected padded number string
            const paddedNumber = number.toString().padStart(padding, '0');
            
            // Property: The result should contain the padded number
            expect(result).toContain(paddedNumber);
            
            // Property: The result should end with the extension
            expect(result.endsWith(extension)).toBe(true);
            
            // Property: If we remove the extension, the remaining part should still contain the padded number
            const withoutExtension = result.slice(0, result.length - extension.length);
            expect(withoutExtension).toContain(paddedNumber);
            
            // Property: The padded number should have the correct length (at least padding digits)
            expect(paddedNumber.length).toBeGreaterThanOrEqual(Math.min(padding, number.toString().length));
            
            // Property: If padding is specified, numbers smaller than the padding should have leading zeros
            if (number.toString().length < padding) {
              expect(paddedNumber.length).toBe(padding);
              expect(paddedNumber.startsWith('0')).toBe(true);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Feature: bulk-file-renamer, Property 2: Extension preservation
     * Validates: Requirements 1.3, 3.4, 4.5, 8.2
     * 
     * Property: For any pattern, original filename, number, padding, and extension,
     * the generated filename must always end with the exact extension provided.
     * The extension should be preserved regardless of any transformations applied
     * to the filename body.
     */
    it('property: Extension is always preserved in generated filenames', () => {
      // Generator for valid filename strings (alphanumeric, spaces, underscores, hyphens)
      const filenameCharArb = fc.oneof(
        fc.constantFrom(' ', '_', '-'),
        fc.integer({ min: 48, max: 57 }).map(n => String.fromCharCode(n)), // 0-9
        fc.integer({ min: 65, max: 90 }).map(n => String.fromCharCode(n)), // A-Z
        fc.integer({ min: 97, max: 122 }).map(n => String.fromCharCode(n)) // a-z
      );
      
      const filenameStringArb = fc.array(filenameCharArb, { minLength: 1, maxLength: 30 })
        .map(chars => chars.join(''))
        .filter(s => s.trim().length > 0);

      // Generator for various naming patterns
      const patternArb = fc.oneof(
        fc.constant('{Name}'),
        fc.constant('{Number}'),
        fc.constant('{Name}_{Number}'),
        fc.constant('{Number}_{Name}'),
        fc.tuple(fc.string({ minLength: 0, maxLength: 10 }), fc.string({ minLength: 0, maxLength: 10 }))
          .map(([prefix, suffix]) => `${prefix}{Name}${suffix}`),
        fc.tuple(fc.string({ minLength: 0, maxLength: 10 }), fc.string({ minLength: 0, maxLength: 10 }))
          .map(([prefix, suffix]) => `${prefix}{Number}${suffix}`),
        fc.constant('IMG_{Number}'),
        fc.constant('photo_{Name}'),
        fc.string({ minLength: 1, maxLength: 20 }) // Static pattern with no placeholders
      );

      // Generator for file extensions (including edge cases)
      const extensionArb = fc.oneof(
        fc.constant('.jpg'),
        fc.constant('.jpeg'),
        fc.constant('.png'),
        fc.constant('.gif'),
        fc.constant('.pdf'),
        fc.constant('.txt'),
        fc.constant('.doc'),
        fc.constant('.docx'),
        fc.constant('.mp4'),
        fc.constant('.mp3'),
        fc.constant('.tar.gz'), // Multi-part extension
        fc.constant('.min.js'), // Multi-part extension
        fc.constant(''), // No extension
        // Generate random extensions
        fc.string({ minLength: 2, maxLength: 5 })
          .filter(s => /^[a-z0-9]+$/i.test(s))
          .map(s => '.' + s)
      );

      // Generator for numbers (positive integers)
      const numberArb = fc.integer({ min: 1, max: 9999 });
      
      // Generator for padding (0 to 6 digits)
      const paddingArb = fc.integer({ min: 0, max: 6 });

      fc.assert(
        fc.property(
          patternArb,
          filenameStringArb,
          numberArb,
          paddingArb,
          extensionArb,
          (pattern, originalName, number, padding, extension) => {
            const result = generateFilename(pattern, originalName, number, padding, extension);
            
            // Property 1: The result MUST end with the exact extension provided
            expect(result.endsWith(extension)).toBe(true);
            
            // Property 2: The extension should appear exactly once at the end
            if (extension.length > 0) {
              const lastOccurrence = result.lastIndexOf(extension);
              expect(lastOccurrence).toBe(result.length - extension.length);
            }
            
            // Property 3: Removing the extension should give us the filename body
            const filenameBody = result.slice(0, result.length - extension.length);
            expect(filenameBody + extension).toBe(result);
            
            // Property 4: The filename body should not be empty (unless pattern is empty)
            if (pattern.length > 0 || originalName.length > 0) {
              expect(filenameBody.length).toBeGreaterThan(0);
            }
            
            // Property 5: Extension should be unchanged regardless of pattern complexity
            // This ensures no transformation is applied to the extension itself
            const extractedExt = result.substring(result.length - extension.length);
            expect(extractedExt).toBe(extension);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
