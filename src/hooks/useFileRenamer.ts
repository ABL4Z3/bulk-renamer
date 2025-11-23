/**
 * Custom hook for managing file renaming state and operations
 */

import { useState, useEffect, useCallback } from 'react';
import type { UploadedFile, NamingConfig, RenamedFile, CaseTransform } from '../types';
import { createUploadedFile, detectNamingConflicts } from '../services/fileService';
import { generateFilename } from '../services/namingService';
import { toKebabCase, toCamelCase, toSnakeCase } from '../services/caseTransformService';
import { createZipArchive, downloadZip } from '../services/zipService';

/**
 * Hook options
 */
export interface UseFileRenamerOptions {
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
}

/**
 * Hook return type
 */
export interface UseFileRenamerReturn {
  // State
  files: UploadedFile[];
  namingConfig: NamingConfig;
  renamedFiles: RenamedFile[];
  errors: string[];
  isGeneratingZip: boolean;
  
  // Actions
  addFiles: (newFiles: File[]) => void;
  removeFile: (fileId: string) => void;
  reorderFiles: (fileIds: string[]) => void;
  updatePattern: (pattern: string) => void;
  updateCaseTransform: (caseTransform: CaseTransform) => void;
  generateZip: () => Promise<void>;
}

/**
 * Default naming configuration
 */
const DEFAULT_NAMING_CONFIG: NamingConfig = {
  pattern: '{Name}_{Number}',
  caseTransform: 'none',
  startNumber: 1,
  numberPadding: 3,
};

/**
 * Custom hook for file renaming functionality
 */
export function useFileRenamer(options: UseFileRenamerOptions = {}): UseFileRenamerReturn {
  const { onSuccess, onError } = options;
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [namingConfig, setNamingConfig] = useState<NamingConfig>(DEFAULT_NAMING_CONFIG);
  const [renamedFiles, setRenamedFiles] = useState<RenamedFile[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);

  /**
   * Applies case transformation to a filename
   */
  const applyCaseTransform = useCallback((filename: string, transform: CaseTransform): string => {
    switch (transform) {
      case 'kebab-case':
        return toKebabCase(filename);
      case 'camelCase':
        return toCamelCase(filename);
      case 'snake_case':
        return toSnakeCase(filename);
      case 'none':
      default:
        return filename;
    }
  }, []);

  /**
   * Recalculates renamed files based on current state
   */
  useEffect(() => {
    if (files.length === 0) {
      setRenamedFiles([]);
      setErrors([]);
      return;
    }

    const newErrors: string[] = [];

    // Validate pattern
    if (!namingConfig.pattern || namingConfig.pattern.trim() === '') {
      newErrors.push('Naming pattern cannot be empty');
      setErrors(newErrors);
      setRenamedFiles([]);
      return;
    }

    // Generate renamed files
    const renamed: RenamedFile[] = files.map((file, index) => {
      // Extract filename without extension
      const nameWithoutExt = file.originalName.substring(
        0,
        file.originalName.length - file.extension.length
      );

      // Apply case transformation to the original name
      const transformedName = applyCaseTransform(nameWithoutExt, namingConfig.caseTransform);

      // Generate the new filename
      const number = namingConfig.startNumber + index;
      const newFilename = generateFilename(
        namingConfig.pattern,
        transformedName,
        number,
        namingConfig.numberPadding,
        file.extension
      );

      // Extract new name without extension for display
      const newName = newFilename.substring(0, newFilename.length - file.extension.length);

      return {
        originalFile: file,
        newName,
        newFilename,
        hasConflict: false,
      };
    });

    // Detect naming conflicts
    const allNewFilenames = renamed.map(rf => rf.newFilename);
    const conflicts = detectNamingConflicts(allNewFilenames);

    // Mark files with conflicts
    if (conflicts.length > 0) {
      renamed.forEach(rf => {
        if (conflicts.includes(rf.newFilename)) {
          rf.hasConflict = true;
        }
      });
      newErrors.push(`Naming conflicts detected: ${conflicts.length} duplicate filename(s)`);
    }

    setRenamedFiles(renamed);
    setErrors(newErrors);
  }, [files, namingConfig, applyCaseTransform]);

  /**
   * Adds new files to the list
   */
  const addFiles = useCallback((newFiles: File[]) => {
    setFiles(prevFiles => {
      const startOrder = prevFiles.length;
      const uploadedFiles = newFiles.map((file, index) =>
        createUploadedFile(file, startOrder + index)
      );
      return [...prevFiles, ...uploadedFiles];
    });
  }, []);

  /**
   * Removes a file from the list
   */
  const removeFile = useCallback((fileId: string) => {
    setFiles(prevFiles => {
      const filtered = prevFiles.filter(f => f.id !== fileId);
      // Reorder remaining files
      return filtered.map((file, index) => ({
        ...file,
        order: index,
      }));
    });
  }, []);

  /**
   * Reorders files based on new order of IDs
   */
  const reorderFiles = useCallback((fileIds: string[]) => {
    setFiles(prevFiles => {
      // Create a map for quick lookup
      const fileMap = new Map(prevFiles.map(f => [f.id, f]));
      
      // Build new array in the specified order
      const reordered = fileIds
        .map(id => fileMap.get(id))
        .filter((f): f is UploadedFile => f !== undefined)
        .map((file, index) => ({
          ...file,
          order: index,
        }));
      
      return reordered;
    });
  }, []);

  /**
   * Updates the naming pattern
   */
  const updatePattern = useCallback((pattern: string) => {
    setNamingConfig(prev => ({
      ...prev,
      pattern,
    }));
  }, []);

  /**
   * Updates the case transformation
   */
  const updateCaseTransform = useCallback((caseTransform: CaseTransform) => {
    setNamingConfig(prev => ({
      ...prev,
      caseTransform,
    }));
  }, []);

  /**
   * Generates and downloads a zip file with renamed files
   */
  const generateZip = useCallback(async () => {
    // Validate before generating
    if (files.length === 0) {
      const errorMsg = 'Cannot generate zip: no files uploaded';
      setErrors([errorMsg]);
      onError?.(errorMsg);
      return;
    }

    if (!namingConfig.pattern || namingConfig.pattern.trim() === '') {
      const errorMsg = 'Cannot generate zip: naming pattern is empty';
      setErrors([errorMsg]);
      onError?.(errorMsg);
      return;
    }

    if (renamedFiles.some(rf => rf.hasConflict)) {
      const errorMsg = 'Cannot generate zip: naming conflicts exist';
      setErrors([errorMsg]);
      onError?.(errorMsg);
      return;
    }

    setIsGeneratingZip(true);
    setErrors([]);

    try {
      const zipBlob = await createZipArchive(renamedFiles);
      downloadZip(zipBlob, 'renamed-files.zip');
      
      // Show success message
      onSuccess?.(`Successfully downloaded ${files.length} renamed ${files.length === 1 ? 'file' : 'files'}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      const fullErrorMsg = `Failed to generate zip: ${errorMessage}`;
      setErrors([fullErrorMsg]);
      onError?.(fullErrorMsg);
    } finally {
      setIsGeneratingZip(false);
    }
  }, [files, namingConfig.pattern, renamedFiles, onSuccess, onError]);

  return {
    files,
    namingConfig,
    renamedFiles,
    errors,
    isGeneratingZip,
    addFiles,
    removeFile,
    reorderFiles,
    updatePattern,
    updateCaseTransform,
    generateZip,
  };
}
