import { describe, it, expect } from 'vitest';
import { toKebabCase, toCamelCase, toSnakeCase } from './caseTransformService';
import * as fc from 'fast-check';

describe('caseTransformService', () => {
  describe('toKebabCase', () => {
    it('converts space-separated words to kebab-case', () => {
      expect(toKebabCase('Hello World')).toBe('hello-world');
    });

    it('converts camelCase to kebab-case', () => {
      expect(toKebabCase('myFileName')).toBe('my-file-name');
    });

    it('converts snake_case to kebab-case', () => {
      expect(toKebabCase('some_mixed_case')).toBe('some-mixed-case');
    });

    it('handles already kebab-case strings', () => {
      expect(toKebabCase('already-kebab-case')).toBe('already-kebab-case');
    });

    /**
     * Feature: bulk-file-renamer, Property 6: Kebab-case transformation correctness
     * Validates: Requirements 4.1
     * 
     * Property: For any valid filename string (alphanumeric, spaces, underscores, hyphens),
     * the kebab-case transformation should produce a string that is all lowercase,
     * uses hyphens as separators, and has no consecutive hyphens or leading/trailing hyphens.
     */
    it('property: kebab-case transformation produces valid kebab-case format', () => {
      // Generator for valid filename characters: letters, numbers, spaces, underscores, hyphens
      const filenameCharArb = fc.oneof(
        fc.constantFrom(' ', '_', '-'),
        fc.integer({ min: 48, max: 57 }).map(n => String.fromCharCode(n)), // 0-9
        fc.integer({ min: 65, max: 90 }).map(n => String.fromCharCode(n)), // A-Z
        fc.integer({ min: 97, max: 122 }).map(n => String.fromCharCode(n)) // a-z
      );
      
      const filenameStringArb = fc.array(filenameCharArb, { minLength: 1, maxLength: 50 })
        .map(chars => chars.join(''))
        .filter(s => s.trim().length > 0 && /[a-zA-Z0-9]/.test(s));

      fc.assert(
        fc.property(
          filenameStringArb,
          (input) => {
            const result = toKebabCase(input);
            
            // Property 1: Result should be all lowercase
            expect(result).toBe(result.toLowerCase());
            
            // Property 2: Result should only contain lowercase letters, numbers, and hyphens
            expect(result).toMatch(/^[a-z0-9-]+$/);
            
            // Property 3: Result should not have consecutive hyphens
            expect(result).not.toMatch(/--/);
            
            // Property 4: Result should not start or end with a hyphen
            expect(result).not.toMatch(/^-/);
            expect(result).not.toMatch(/-$/);
            
            // Property 5: Result should not be empty (since input is non-empty after trim)
            expect(result.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('toCamelCase', () => {
    it('converts space-separated words to camelCase', () => {
      expect(toCamelCase('Hello World')).toBe('helloWorld');
    });

    it('converts kebab-case to camelCase', () => {
      expect(toCamelCase('my-file-name')).toBe('myFileName');
    });

    it('converts snake_case to camelCase', () => {
      expect(toCamelCase('some_mixed_case')).toBe('someMixedCase');
    });

    it('handles already camelCase strings', () => {
      expect(toCamelCase('alreadyCamelCase')).toBe('alreadyCamelCase');
    });

    /**
     * Feature: bulk-file-renamer, Property 7: CamelCase transformation correctness
     * Validates: Requirements 4.2
     * 
     * Property: For any valid filename string (alphanumeric, spaces, underscores, hyphens),
     * the camelCase transformation should produce a string that starts with a lowercase letter,
     * has no spaces/hyphens/underscores, and contains only alphanumeric characters.
     */
    it('property: camelCase transformation produces valid camelCase format', () => {
      // Generator for valid filename characters: letters, numbers, spaces, underscores, hyphens
      const filenameCharArb = fc.oneof(
        fc.constantFrom(' ', '_', '-'),
        fc.integer({ min: 48, max: 57 }).map(n => String.fromCharCode(n)), // 0-9
        fc.integer({ min: 65, max: 90 }).map(n => String.fromCharCode(n)), // A-Z
        fc.integer({ min: 97, max: 122 }).map(n => String.fromCharCode(n)) // a-z
      );
      
      const filenameStringArb = fc.array(filenameCharArb, { minLength: 1, maxLength: 50 })
        .map(chars => chars.join(''))
        .filter(s => s.trim().length > 0 && /[a-zA-Z0-9]/.test(s));

      fc.assert(
        fc.property(
          filenameStringArb,
          (input) => {
            const result = toCamelCase(input);
            
            // Property 1: Result should not be empty (since input is non-empty after trim)
            expect(result.length).toBeGreaterThan(0);
            
            // Property 2: Result should only contain letters and numbers (no spaces, hyphens, or underscores)
            expect(result).toMatch(/^[a-zA-Z0-9]+$/);
            
            // Property 3: Result should start with a lowercase letter (if it starts with a letter)
            if (/^[a-zA-Z]/.test(result)) {
              expect(result[0]).toBe(result[0].toLowerCase());
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('toSnakeCase', () => {
    it('converts space-separated words to snake_case', () => {
      expect(toSnakeCase('Hello World')).toBe('hello_world');
    });

    it('converts camelCase to snake_case', () => {
      expect(toSnakeCase('myFileName')).toBe('my_file_name');
    });

    it('converts kebab-case to snake_case', () => {
      expect(toSnakeCase('some-mixed-case')).toBe('some_mixed_case');
    });

    it('handles already snake_case strings', () => {
      expect(toSnakeCase('already_snake_case')).toBe('already_snake_case');
    });

    /**
     * Feature: bulk-file-renamer, Property 8: Snake_case transformation correctness
     * Validates: Requirements 4.3
     * 
     * Property: For any valid filename string (alphanumeric, spaces, underscores, hyphens),
     * the snake_case transformation should produce a string that is all lowercase,
     * uses underscores as separators, and has no consecutive underscores or leading/trailing underscores.
     */
    it('property: snake_case transformation produces valid snake_case format', () => {
      // Generator for valid filename characters: letters, numbers, spaces, underscores, hyphens
      const filenameCharArb = fc.oneof(
        fc.constantFrom(' ', '_', '-'),
        fc.integer({ min: 48, max: 57 }).map(n => String.fromCharCode(n)), // 0-9
        fc.integer({ min: 65, max: 90 }).map(n => String.fromCharCode(n)), // A-Z
        fc.integer({ min: 97, max: 122 }).map(n => String.fromCharCode(n)) // a-z
      );
      
      const filenameStringArb = fc.array(filenameCharArb, { minLength: 1, maxLength: 50 })
        .map(chars => chars.join(''))
        .filter(s => s.trim().length > 0 && /[a-zA-Z0-9]/.test(s));

      fc.assert(
        fc.property(
          filenameStringArb,
          (input) => {
            const result = toSnakeCase(input);
            
            // Property 1: Result should be all lowercase
            expect(result).toBe(result.toLowerCase());
            
            // Property 2: Result should only contain lowercase letters, numbers, and underscores
            expect(result).toMatch(/^[a-z0-9_]+$/);
            
            // Property 3: Result should not have consecutive underscores
            expect(result).not.toMatch(/__/);
            
            // Property 4: Result should not start or end with an underscore
            expect(result).not.toMatch(/^_/);
            expect(result).not.toMatch(/_$/);
            
            // Property 5: Result should not be empty (since input is non-empty after trim)
            expect(result.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
