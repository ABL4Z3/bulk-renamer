# Implementation Plan

- [x] 1. Set up project structure and dependencies




  - Create React + TypeScript project using Vite
  - Install dependencies: @dnd-kit/core, @dnd-kit/sortable, jszip, and file-saver
  - Set up TypeScript configuration with strict mode
  - Configure CSS Modules or Tailwind CSS
  - Create directory structure: components/, services/, types/, hooks/
  - _Requirements: All_

- [x] 2. Implement core data types and interfaces





  - Define TypeScript interfaces in types/index.ts: UploadedFile, NamingConfig, CaseTransform, RenamedFile
  - _Requirements: All_

- [ ] 3. Implement case transformation service

  - [x] 3.1 Create caseTransformService.ts with transformation functions



    - Implement toKebabCase function
    - Implement toCamelCase function
    - Implement toSnakeCase function
    - _Requirements: 4.1, 4.2, 4.3_
  - [x] 3.2 Write property test for kebab-case transformation




    - **Property 6: Kebab-case transformation correctness**
    - **Validates: Requirements 4.1**
  - [x] 3.3 Write property test for CamelCase transformation






    - **Property 7: CamelCase transformation correctness**
    - **Validates: Requirements 4.2**
  - [x] 3.4 Write property test for snake_case transformation






    - **Property 8: Snake_case transformation correctness**
    - **Validates: Requirements 4.3**

- [x] 4. Implement naming service




  - [x] 4.1 Create namingService.ts with pattern parsing and filename generation


    - Implement parsePattern function to identify placeholders
    - Implement generateFilename function that replaces {Name} and {Number}
    - Implement extractExtension function to separate filename from extension
    - Ensure extension preservation in all operations
    - _Requirements: 3.1, 3.2, 3.4, 4.5_
  - [x] 4.2 Write property test for name placeholder replacement






    - **Property 4: Name placeholder replacement**
    - **Validates: Requirements 3.1**
  - [x] 4.3 Write property test for number placeholder replacement





    - **Property 5: Number placeholder replacement**
    - **Validates: Requirements 3.2**
  - [x] 4.4 Write property test for extension preservation






    - **Property 2: Extension preservation**
    - **Validates: Requirements 1.3, 3.4, 4.5, 8.2**

- [x] 5. Implement file service





  - [x] 5.1 Create fileService.ts with file operations


    - Implement createUploadedFile function to convert File to UploadedFile
    - Implement validateFiles function to check for empty lists
    - Implement detectNamingConflicts function to find duplicate filenames
    - Implement generateThumbnail function for image files (async)
    - _Requirements: 1.2, 1.5, 6.4, 8.1_
  - [x] 5.2 Write property test for file upload acceptance






    - **Property 1: File upload acceptance**
    - **Validates: Requirements 1.2, 8.1**
  - [x] 5.3 Write property test for naming conflict detection






    - **Property 14: Naming conflict detection**
    - **Validates: Requirements 6.4**
  - [x] 5.4 Write property test for empty input validation






    - **Property 13: Empty input validation**
    - **Validates: Requirements 1.5, 3.5**

- [-] 6. Implement zip service


  - [x] 6.1 Create zipService.ts with zip archive creation



    - Implement createZipArchive function using JSZip
    - Implement downloadZip function to trigger browser download
    - Ensure binary file integrity is maintained
    - _Requirements: 6.1, 6.2, 6.3, 8.4_
  - [x] 6.2 Write property test for zip archive integrity






    - **Property 10: Zip archive integrity**
    - **Validates: Requirements 6.1, 6.2, 8.4**

- [x] 7. Implement custom hook for state management




  - [x] 7.1 Create useFileRenamer.ts hook


    - Implement state for files, namingConfig, renamedFiles, and errors
    - Implement addFiles action
    - Implement removeFile action
    - Implement reorderFiles action
    - Implement updatePattern action
    - Implement updateCaseTransform action
    - Implement generateZip action
    - Add useEffect to recalculate renamedFiles when state changes
    - _Requirements: 1.2, 2.1, 3.1, 3.2, 4.1, 4.2, 4.3, 5.1, 6.1, 7.1, 7.2_
  - [x] 7.2 Write property test for order consistency after reordering





    - **Property 3: Order consistency after reordering**
    - **Validates: Requirements 2.1, 2.2, 2.4**
  - [x] 7.3 Write property test for file removal






    - **Property 11: File removal**
    - **Validates: Requirements 7.1**
  - [x] 7.4 Write property test for renumbering after removal






    - **Property 12: Renumbering after removal**
    - **Validates: Requirements 7.2**
  - [x] 7.5 Write property test for preview synchronization






    - **Property 9: Preview synchronization**
    - **Validates: Requirements 2.2, 5.1, 5.2, 7.3**
  - [x] 7.6 Write property test for state persistence after download






    - **Property 15: State persistence after download**
    - **Validates: Requirements 6.5**

- [x] 8. Checkpoint - Ensure all tests pass




  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement FileUploadZone component




  - [x] 9.1 Create FileUploadZone.tsx


    - Implement drag-and-drop event handlers (onDragOver, onDragLeave, onDrop)
    - Implement file input for click-to-upload
    - Add visual feedback for drag state (border highlight, background change)
    - Call onFilesAdded prop when files are dropped or selected
    - _Requirements: 1.1, 1.2_

- [x] 10. Implement FileCard component





  - [x] 10.1 Create FileCard.tsx


    - Display file icon or thumbnail
    - Show original filename
    - Show renamed filename preview
    - Add remove button with onRemove handler
    - Integrate drag handle for @dnd-kit
    - Style with CSS Modules or Tailwind
    - _Requirements: 1.4, 5.3, 7.1_

- [x] 11. Implement FileList component




  - [x] 11.1 Create FileList.tsx

    - Set up @dnd-kit DndContext and SortableContext
    - Render FileCard components for each file
    - Implement onDragEnd handler to update file order
    - Call onReorder prop with new order
    - Display empty state when no files present
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 7.4_

- [x] 12. Implement NamingPatternInput component




  - [x] 12.1 Create NamingPatternInput.tsx


    - Create text input for pattern entry
    - Display placeholder documentation ({Name}, {Number})
    - Call onChange prop when pattern changes
    - Show validation error for empty pattern
    - _Requirements: 3.1, 3.2, 3.3, 3.5_

- [x] 13. Implement CaseTransformSelector component




  - [x] 13.1 Create CaseTransformSelector.tsx


    - Create button group for case transformation options (none, kebab-case, CamelCase, snake_case)
    - Highlight selected transformation
    - Show example for each transformation on hover or below buttons
    - Call onChange prop when selection changes
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 14. Implement PreviewPanel component




  - [x] 14.1 Create PreviewPanel.tsx


    - Display table or list with original → new filename mappings
    - Highlight files with naming conflicts in red
    - Show file count and any validation errors
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 15. Implement RenameButton component




  - [x] 15.1 Create RenameButton.tsx


    - Create button that triggers zip generation
    - Disable button when files list is empty or pattern is empty or conflicts exist
    - Show loading spinner during zip generation
    - Call generateZip action from hook
    - _Requirements: 6.1, 6.3_

- [x] 16. Integrate all components in App.tsx




  - [x] 16.1 Create main App component


    - Use useFileRenamer hook for state management
    - Render FileUploadZone component
    - Render NamingPatternInput component
    - Render CaseTransformSelector component
    - Render FileList component
    - Render PreviewPanel component
    - Render RenameButton component
    - Add application header and layout
    - _Requirements: All_

- [x] 17. Add error handling and user feedback





  - [x] 17.1 Implement error display


    - Create notification/toast component for errors
    - Display validation errors inline where appropriate
    - Show success message after download
    - Handle and display zip creation errors
    - _Requirements: 1.5, 3.5, 6.4_

- [x] 18. Implement accessibility features





  - [x] 18.1 Add accessibility attributes


    - Add ARIA labels to all interactive elements
    - Ensure keyboard navigation works for drag-and-drop (add keyboard shortcuts)
    - Use semantic HTML elements
    - Test with screen reader
    - Ensure color contrast meets WCAG standards
    - _Requirements: All_

- [x] 19. Add performance optimizations




  - [x] 19.1 Optimize rendering


    - Wrap FileCard in React.memo
    - Debounce pattern input (300ms delay)
    - Use useCallback for event handlers
    - Lazy load thumbnails for images
    - _Requirements: All_

- [x] 20. Final checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.
