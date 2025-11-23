import { describe, it, expect } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import { useFileRenamer } from './useFileRenamer';
import * as fc from 'fast-check';

describe('useFileRenamer', () => {


  /**
   * Feature: bulk-file-renamer, Property 3: Order consistency after reordering
   * Validates: Requirements 2.1, 2.2, 2.4
   * 
   * Property: For any list of files and any valid reordering of those files,
   * after calling reorderFiles with the new order, the files array should:
   * 1. Contain exactly the same files (by ID)
   * 2. Be in the exact order specified by the reorderFiles call
   * 3. Have order properties that match their position in the array
   * 4. Have renamedFiles that reflect the new numbering based on the new order
   */
  it('property: Order consistency after reordering for all file lists', () => {
    // Generator for arrays of unique file indices
    const uniqueIndicesArb = fc.uniqueArray(fc.integer({ min: 0, max: 1000 }), { minLength: 3, maxLength: 10 });

    // Map indices to File objects - create them all at once to avoid timing issues
    const filesArrayArb = uniqueIndicesArb.map(indices => {
      // Create all files in a single batch to ensure they have similar timestamps
      const files = [];
      for (const id of indices) {
        files.push(new File([`content${id}`], `file${id}.txt`, { type: 'text/plain' }));
      }
      return files;
    });

    fc.assert(
      fc.property(filesArrayArb, (files) => {
        // Clean up any previous renders
        cleanup();
        
        // Render the hook
        const { result } = renderHook(() => useFileRenamer());

        // Add files to the hook
        act(() => {
          result.current.addFiles(files);
        });

        // Get the current file IDs in their original order
        const originalFileIds = result.current.files.map(f => f.id);
        const originalFiles = [...result.current.files];

        // Property 1: Files should be added with sequential order values
        originalFiles.forEach((file, index) => {
          expect(file.order).toBe(index);
        });

        // Create a shuffled version of the IDs by reversing them
        // This is a simple but valid reordering that doesn't require additional randomness
        const shuffledIds = [...originalFileIds].reverse();

        // Reorder the files
        act(() => {
          result.current.reorderFiles(shuffledIds);
        });

        // Get the reordered files after the state update
        const reorderedFiles = result.current.files;
        const reorderedIds = reorderedFiles.map(f => f.id);

        // Property 2: The number of files should remain the same
        expect(reorderedFiles.length).toBe(originalFiles.length);

        // Property 3: All original file IDs should still be present
        expect([...reorderedIds].sort()).toEqual([...originalFileIds].sort());

        // Property 4: Files should be in the exact order specified by shuffledIds
        expect(reorderedIds).toEqual(shuffledIds);

        // Property 5: Each file's order property should match its position in the array
        reorderedFiles.forEach((file, index) => {
          expect(file.order).toBe(index);
        });

        // Property 6: The renamed files should reflect the new numbering
        const renamedFiles = result.current.renamedFiles;
        expect(renamedFiles.length).toBe(reorderedFiles.length);

        // Property 7: Each renamed file should correspond to the file at the same index
        renamedFiles.forEach((renamedFile, index) => {
          expect(renamedFile.originalFile.id).toBe(reorderedFiles[index].id);
        });

        // Property 8: The numbering in renamed files should be sequential based on new order
        // Extract numbers from the renamed filenames
        const startNumber = 1;
        
        renamedFiles.forEach((renamedFile, index) => {
          const expectedNumber = startNumber + index;
          // The renamed filename should contain the padded number
          const paddedNumber = expectedNumber.toString().padStart(3, '0');
          expect(renamedFile.newFilename).toContain(paddedNumber);
        });
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: bulk-file-renamer, Property 11: File removal
   * Validates: Requirements 7.1
   * 
   * Property: For any list of files and any valid file in that list,
   * after calling removeFile with that file's ID:
   * 1. The file should no longer be in the files array
   * 2. All remaining files should still be present
   * 3. The remaining files should have sequential order properties (0, 1, 2, ...)
   * 4. The renamedFiles should reflect the updated list without the removed file
   */
  it('property: File removal for all file lists', () => {
    // Generator for arrays of unique file indices
    const uniqueIndicesArb = fc.uniqueArray(fc.integer({ min: 0, max: 1000 }), { minLength: 2, maxLength: 10 });

    // Map indices to File objects
    const filesArrayArb = uniqueIndicesArb.map(indices => {
      const files = [];
      for (const id of indices) {
        files.push(new File([`content${id}`], `file${id}.txt`, { type: 'text/plain' }));
      }
      return files;
    });

    fc.assert(
      fc.property(filesArrayArb, (files) => {
        // Clean up any previous renders
        cleanup();
        
        // Render the hook
        const { result } = renderHook(() => useFileRenamer());

        // Add files to the hook
        act(() => {
          result.current.addFiles(files);
        });

        // Get the current files
        const originalFiles = [...result.current.files];
        const originalCount = originalFiles.length;

        // Property precondition: We should have at least 2 files
        if (originalCount < 2) {
          return true; // Skip this test case
        }

        // Pick a file to remove (choose the middle one for variety)
        const indexToRemove = Math.floor(originalCount / 2);
        const fileToRemove = originalFiles[indexToRemove];
        const fileIdToRemove = fileToRemove.id;

        // Get IDs of files that should remain
        const expectedRemainingIds = originalFiles
          .filter(f => f.id !== fileIdToRemove)
          .map(f => f.id);

        // Remove the file
        act(() => {
          result.current.removeFile(fileIdToRemove);
        });

        // Get the files after removal
        const filesAfterRemoval = result.current.files;

        // Property 1: The removed file should no longer be in the array
        expect(filesAfterRemoval.find(f => f.id === fileIdToRemove)).toBeUndefined();

        // Property 2: The number of files should be reduced by 1
        expect(filesAfterRemoval.length).toBe(originalCount - 1);

        // Property 3: All remaining files should still be present
        const remainingIds = filesAfterRemoval.map(f => f.id);
        expect([...remainingIds].sort()).toEqual([...expectedRemainingIds].sort());

        // Property 4: The remaining files should have sequential order properties
        filesAfterRemoval.forEach((file, index) => {
          expect(file.order).toBe(index);
        });

        // Property 5: The renamedFiles should reflect the updated list
        const renamedFiles = result.current.renamedFiles;
        expect(renamedFiles.length).toBe(filesAfterRemoval.length);

        // Property 6: Each renamed file should correspond to a file in the updated list
        renamedFiles.forEach((renamedFile, index) => {
          expect(renamedFile.originalFile.id).toBe(filesAfterRemoval[index].id);
        });

        // Property 7: The removed file should not appear in renamedFiles
        expect(renamedFiles.find(rf => rf.originalFile.id === fileIdToRemove)).toBeUndefined();

        // Property 8: The numbering in renamed files should be sequential starting from 1
        const startNumber = 1;
        renamedFiles.forEach((renamedFile, index) => {
          const expectedNumber = startNumber + index;
          const paddedNumber = expectedNumber.toString().padStart(3, '0');
          expect(renamedFile.newFilename).toContain(paddedNumber);
        });
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: bulk-file-renamer, Property 12: Renumbering after removal
   * Validates: Requirements 7.2
   * 
   * Property: For any list of files, after removing a file from any position,
   * the remaining files should be renumbered sequentially without gaps.
   * Specifically:
   * 1. Numbers should start from the configured startNumber (default 1)
   * 2. Numbers should be consecutive with no gaps
   * 3. Files after the removed position should have their numbers decreased by 1
   * 4. The numbering should be independent of which file was removed
   */
  it('property: Renumbering after removal for all file lists', () => {
    // Generator for arrays of unique file indices
    const uniqueIndicesArb = fc.uniqueArray(fc.integer({ min: 0, max: 1000 }), { minLength: 3, maxLength: 10 });

    // Map indices to File objects
    const filesArrayArb = uniqueIndicesArb.map(indices => {
      const files = [];
      for (const id of indices) {
        files.push(new File([`content${id}`], `file${id}.txt`, { type: 'text/plain' }));
      }
      return files;
    });

    fc.assert(
      fc.property(filesArrayArb, (files) => {
        // Clean up any previous renders
        cleanup();
        
        // Render the hook
        const { result } = renderHook(() => useFileRenamer());

        // Add files to the hook
        act(() => {
          result.current.addFiles(files);
        });

        // Get the current files and their numbering before removal
        const originalFiles = [...result.current.files];
        const originalCount = originalFiles.length;
        const originalRenamedFiles = [...result.current.renamedFiles];

        // Property precondition: We should have at least 3 files
        if (originalCount < 3) {
          return true; // Skip this test case
        }

        // Pick a file to remove (choose the middle one for variety)
        const indexToRemove = Math.floor(originalCount / 2);
        const fileToRemove = originalFiles[indexToRemove];
        const fileIdToRemove = fileToRemove.id;

        // Capture the numbers before removal for files that will remain
        const numbersBeforeRemoval = originalRenamedFiles.map((rf, index) => {
          // Extract the number from the filename (pattern is {Name}_{Number})
          const match = rf.newFilename.match(/_(\d+)\./);
          return match ? parseInt(match[1], 10) : index + 1;
        });

        // Remove the file
        act(() => {
          result.current.removeFile(fileIdToRemove);
        });

        // Get the files and renamed files after removal
        const filesAfterRemoval = result.current.files;
        const renamedFilesAfterRemoval = result.current.renamedFiles;

        // Property 1: The number of renamed files should match the number of remaining files
        expect(renamedFilesAfterRemoval.length).toBe(filesAfterRemoval.length);
        expect(renamedFilesAfterRemoval.length).toBe(originalCount - 1);

        // Property 2: Numbers should be consecutive starting from startNumber (default 1)
        const startNumber = result.current.namingConfig.startNumber;
        const expectedNumbers = Array.from(
          { length: renamedFilesAfterRemoval.length },
          (_, i) => startNumber + i
        );

        const actualNumbers = renamedFilesAfterRemoval.map(rf => {
          const match = rf.newFilename.match(/_(\d+)\./);
          return match ? parseInt(match[1], 10) : -1;
        });

        expect(actualNumbers).toEqual(expectedNumbers);

        // Property 3: There should be no gaps in the numbering sequence
        for (let i = 0; i < actualNumbers.length - 1; i++) {
          expect(actualNumbers[i + 1] - actualNumbers[i]).toBe(1);
        }

        // Property 4: Files that were before the removed file should keep their relative numbering
        // Files that were after the removed file should have their numbers decreased by 1
        for (let i = 0; i < filesAfterRemoval.length; i++) {
          const currentFile = filesAfterRemoval[i];
          const originalIndex = originalFiles.findIndex(f => f.id === currentFile.id);
          
          // Find the expected number for this file
          const expectedNumber = startNumber + i;
          const actualNumber = actualNumbers[i];
          
          expect(actualNumber).toBe(expectedNumber);

          // Verify the relationship with the original numbering
          if (originalIndex < indexToRemove) {
            // Files before the removed file should have the same number
            expect(actualNumber).toBe(numbersBeforeRemoval[originalIndex]);
          } else {
            // Files after the removed file should have their number decreased by 1
            expect(actualNumber).toBe(numbersBeforeRemoval[originalIndex] - 1);
          }
        }

        // Property 5: The padded format should be consistent (3 digits by default)
        renamedFilesAfterRemoval.forEach(rf => {
          const match = rf.newFilename.match(/_(\d+)\./);
          if (match) {
            const numberStr = match[1];
            expect(numberStr.length).toBe(3); // Default padding is 3
          }
        });

        // Property 6: Each file should have a unique number
        const uniqueNumbers = new Set(actualNumbers);
        expect(uniqueNumbers.size).toBe(actualNumbers.length);
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: bulk-file-renamer, Property 15: State persistence after download
   * Validates: Requirements 6.5
   * 
   * Property: For any list of files and any naming configuration,
   * after calling generateZip to download the renamed files:
   * 1. The files array should remain unchanged (same files, same order)
   * 2. The namingConfig should remain unchanged
   * 3. The renamedFiles preview should remain unchanged
   * 4. The errors array should remain unchanged (or be empty if successful)
   * 5. Users should be able to continue working with the same state
   */
  it('property: State persistence after download for all file lists', async () => {
    // Generator for arrays of unique file indices
    const uniqueIndicesArb = fc.uniqueArray(fc.integer({ min: 0, max: 1000 }), { minLength: 2, maxLength: 8 });

    // Map indices to File objects
    const filesArrayArb = uniqueIndicesArb.map(indices => {
      const files = [];
      for (const id of indices) {
        files.push(new File([`content${id}`], `file${id}.txt`, { type: 'text/plain' }));
      }
      return files;
    });

    // Generator for naming patterns
    const patternArb = fc.oneof(
      fc.constant('{Name}_{Number}'),
      fc.constant('{Number}_{Name}'),
      fc.constant('file_{Number}')
    );

    // Generator for case transforms
    const caseTransformArb = fc.oneof(
      fc.constant('none' as const),
      fc.constant('kebab-case' as const),
      fc.constant('camelCase' as const),
      fc.constant('snake_case' as const)
    );

    await fc.assert(
      fc.asyncProperty(filesArrayArb, patternArb, caseTransformArb, async (files, pattern, caseTransform) => {
        // Clean up any previous renders
        cleanup();
        
        // Render the hook
        const { result } = renderHook(() => useFileRenamer());

        // Add files to the hook
        act(() => {
          result.current.addFiles(files);
        });

        // Update pattern and case transform
        act(() => {
          result.current.updatePattern(pattern);
          result.current.updateCaseTransform(caseTransform);
        });

        // Capture the state before download
        const filesBeforeDownload = [...result.current.files];
        const namingConfigBeforeDownload = { ...result.current.namingConfig };
        const renamedFilesBeforeDownload = [...result.current.renamedFiles];
        const errorsBeforeDownload = [...result.current.errors];

        // Property precondition: Should have no conflicts before download
        const hasConflicts = renamedFilesBeforeDownload.some(rf => rf.hasConflict);
        if (hasConflicts) {
          return true; // Skip this test case if there are conflicts
        }

        // Property precondition: Should have valid pattern
        if (!pattern || pattern.trim() === '') {
          return true; // Skip this test case
        }

        // Generate and download the zip
        await act(async () => {
          await result.current.generateZip();
        });

        // Get the state after download
        const filesAfterDownload = result.current.files;
        const namingConfigAfterDownload = result.current.namingConfig;
        const renamedFilesAfterDownload = result.current.renamedFiles;
        const errorsAfterDownload = result.current.errors;

        // Property 1: The files array should remain unchanged
        expect(filesAfterDownload.length).toBe(filesBeforeDownload.length);
        filesAfterDownload.forEach((file, index) => {
          expect(file.id).toBe(filesBeforeDownload[index].id);
          expect(file.originalName).toBe(filesBeforeDownload[index].originalName);
          expect(file.order).toBe(filesBeforeDownload[index].order);
        });

        // Property 2: The namingConfig should remain unchanged
        expect(namingConfigAfterDownload.pattern).toBe(namingConfigBeforeDownload.pattern);
        expect(namingConfigAfterDownload.caseTransform).toBe(namingConfigBeforeDownload.caseTransform);
        expect(namingConfigAfterDownload.startNumber).toBe(namingConfigBeforeDownload.startNumber);
        expect(namingConfigAfterDownload.numberPadding).toBe(namingConfigBeforeDownload.numberPadding);

        // Property 3: The renamedFiles preview should remain unchanged
        expect(renamedFilesAfterDownload.length).toBe(renamedFilesBeforeDownload.length);
        renamedFilesAfterDownload.forEach((renamedFile, index) => {
          expect(renamedFile.originalFile.id).toBe(renamedFilesBeforeDownload[index].originalFile.id);
          expect(renamedFile.newFilename).toBe(renamedFilesBeforeDownload[index].newFilename);
          expect(renamedFile.newName).toBe(renamedFilesBeforeDownload[index].newName);
          expect(renamedFile.hasConflict).toBe(renamedFilesBeforeDownload[index].hasConflict);
        });

        // Property 4: The errors should be empty or unchanged (successful download shouldn't add errors)
        // If there were no errors before, there should be no errors after
        if (errorsBeforeDownload.length === 0) {
          expect(errorsAfterDownload.length).toBe(0);
        }

        // Property 5: Users should be able to continue working - test by performing another operation
        // Try adding another file
        const newFile = new File(['new content'], 'newfile.txt', { type: 'text/plain' });
        act(() => {
          result.current.addFiles([newFile]);
        });

        // The new file should be added successfully
        expect(result.current.files.length).toBe(filesBeforeDownload.length + 1);
        expect(result.current.renamedFiles.length).toBe(renamedFilesBeforeDownload.length + 1);

        // Property 6: The original files should still be in the same order
        result.current.files.slice(0, filesBeforeDownload.length).forEach((file, index) => {
          expect(file.id).toBe(filesBeforeDownload[index].id);
        });

        // Property 7: Try updating the pattern after download
        const newPattern = '{Number}_{Name}';
        act(() => {
          result.current.updatePattern(newPattern);
        });

        // The pattern should update successfully
        expect(result.current.namingConfig.pattern).toBe(newPattern);
        expect(result.current.renamedFiles.length).toBe(result.current.files.length);

        // Property 8: Try removing a file after download
        const fileToRemove = result.current.files[0].id;
        act(() => {
          result.current.removeFile(fileToRemove);
        });

        // The file should be removed successfully
        expect(result.current.files.find(f => f.id === fileToRemove)).toBeUndefined();
        expect(result.current.renamedFiles.find(rf => rf.originalFile.id === fileToRemove)).toBeUndefined();
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: bulk-file-renamer, Property 9: Preview synchronization
   * Validates: Requirements 2.2, 5.1, 5.2, 7.3
   * 
   * Property: For any list of files and any sequence of state changes
   * (reordering, pattern updates, case transform updates), the renamedFiles
   * preview should always stay synchronized with the current state:
   * 1. The number of renamedFiles should always equal the number of files
   * 2. Each renamedFile should reference the correct originalFile at the same index
   * 3. The newFilename should reflect the current pattern and case transform
   * 4. The order of renamedFiles should match the order of files
   * 5. Changes to any state should immediately update the preview
   */
  it('property: Preview synchronization for all state changes', () => {
    // Generator for arrays of unique file indices
    const uniqueIndicesArb = fc.uniqueArray(fc.integer({ min: 0, max: 1000 }), { minLength: 2, maxLength: 8 });

    // Map indices to File objects
    const filesArrayArb = uniqueIndicesArb.map(indices => {
      const files = [];
      for (const id of indices) {
        files.push(new File([`content${id}`], `file${id}.txt`, { type: 'text/plain' }));
      }
      return files;
    });

    // Generator for naming patterns
    const patternArb = fc.oneof(
      fc.constant('{Name}_{Number}'),
      fc.constant('{Number}_{Name}'),
      fc.constant('{Name}'),
      fc.constant('file_{Number}'),
      fc.constant('doc_{Name}_{Number}')
    );

    // Generator for case transforms
    const caseTransformArb = fc.oneof(
      fc.constant('none' as const),
      fc.constant('kebab-case' as const),
      fc.constant('camelCase' as const),
      fc.constant('snake_case' as const)
    );

    fc.assert(
      fc.property(filesArrayArb, patternArb, caseTransformArb, (files, pattern, caseTransform) => {
        // Clean up any previous renders
        cleanup();
        
        // Render the hook
        const { result } = renderHook(() => useFileRenamer());

        // Add files to the hook
        act(() => {
          result.current.addFiles(files);
        });

        // Property 1: Initial state - renamedFiles count should match files count
        expect(result.current.renamedFiles.length).toBe(result.current.files.length);

        // Property 2: Each renamedFile should reference the correct originalFile
        result.current.renamedFiles.forEach((renamedFile, index) => {
          expect(renamedFile.originalFile.id).toBe(result.current.files[index].id);
        });

        // Update the pattern
        act(() => {
          result.current.updatePattern(pattern);
        });

        // Property 3: After pattern update, preview should still be synchronized
        expect(result.current.renamedFiles.length).toBe(result.current.files.length);
        
        // Property 4: Each renamedFile should still reference the correct originalFile
        result.current.renamedFiles.forEach((renamedFile, index) => {
          expect(renamedFile.originalFile.id).toBe(result.current.files[index].id);
        });

        // Property 5: The newFilename should reflect the new pattern
        result.current.renamedFiles.forEach((renamedFile, index) => {
          // The filename should contain elements from the pattern
          if (pattern.includes('{Name}')) {
            // Should contain some part of the original name
            expect(renamedFile.newFilename.length).toBeGreaterThan(0);
          }
          if (pattern.includes('{Number}')) {
            // Should contain a number
            const expectedNumber = result.current.namingConfig.startNumber + index;
            const paddedNumber = expectedNumber.toString().padStart(3, '0');
            expect(renamedFile.newFilename).toContain(paddedNumber);
          }
        });

        // Update the case transform
        act(() => {
          result.current.updateCaseTransform(caseTransform);
        });

        // Property 6: After case transform update, preview should still be synchronized
        expect(result.current.renamedFiles.length).toBe(result.current.files.length);

        // Property 7: Each renamedFile should still reference the correct originalFile
        result.current.renamedFiles.forEach((renamedFile, index) => {
          expect(renamedFile.originalFile.id).toBe(result.current.files[index].id);
        });

        // Property 8: The newFilename should reflect the case transform
        // We can't easily verify the exact transformation without duplicating the logic,
        // but we can verify that the filename is valid and non-empty
        result.current.renamedFiles.forEach((renamedFile) => {
          expect(renamedFile.newFilename.length).toBeGreaterThan(0);
          expect(renamedFile.newFilename).toContain('.txt');
        });

        // Reorder the files (reverse them)
        const currentFileIds = result.current.files.map(f => f.id);
        const reversedIds = [...currentFileIds].reverse();
        
        act(() => {
          result.current.reorderFiles(reversedIds);
        });

        // Property 9: After reordering, preview should still be synchronized
        expect(result.current.renamedFiles.length).toBe(result.current.files.length);

        // Property 10: The order of renamedFiles should match the new order of files
        result.current.renamedFiles.forEach((renamedFile, index) => {
          expect(renamedFile.originalFile.id).toBe(result.current.files[index].id);
        });

        // Property 11: The numbering should reflect the new order
        result.current.renamedFiles.forEach((renamedFile, index) => {
          if (pattern.includes('{Number}')) {
            const expectedNumber = result.current.namingConfig.startNumber + index;
            const paddedNumber = expectedNumber.toString().padStart(3, '0');
            expect(renamedFile.newFilename).toContain(paddedNumber);
          }
        });

        // Remove a file (if we have more than 1)
        if (result.current.files.length > 1) {
          const fileToRemove = result.current.files[0].id;
          const countBeforeRemoval = result.current.files.length;
          
          act(() => {
            result.current.removeFile(fileToRemove);
          });

          // Property 12: After removal, preview should still be synchronized
          expect(result.current.renamedFiles.length).toBe(result.current.files.length);
          expect(result.current.renamedFiles.length).toBe(countBeforeRemoval - 1);

          // Property 13: Each renamedFile should reference the correct originalFile
          result.current.renamedFiles.forEach((renamedFile, index) => {
            expect(renamedFile.originalFile.id).toBe(result.current.files[index].id);
          });

          // Property 14: The removed file should not appear in the preview
          expect(result.current.renamedFiles.find(rf => rf.originalFile.id === fileToRemove)).toBeUndefined();
        }

        // Property 15: Throughout all changes, no renamedFile should reference a non-existent file
        const finalFileIds = result.current.files.map(f => f.id);
        result.current.renamedFiles.forEach((renamedFile) => {
          expect(finalFileIds).toContain(renamedFile.originalFile.id);
        });
      }),
      { numRuns: 100 }
    );
  });
});
