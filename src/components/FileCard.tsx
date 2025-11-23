import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { memo, useState, useEffect } from 'react';
import type { RenamedFile } from '../types';
import { generateThumbnail } from '../services/fileService';

interface FileCardProps {
  renamedFile: RenamedFile;
  onRemove: (fileId: string) => void;
}

function FileCardComponent({ renamedFile, onRemove }: FileCardProps) {
  const { originalFile, newFilename, hasConflict } = renamedFile;
  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>(originalFile.thumbnailUrl);

  // Lazy load thumbnail for image files
  useEffect(() => {
    // Skip if thumbnail already exists or file is not an image
    if (thumbnailUrl || !originalFile.type.startsWith('image/')) {
      return;
    }

    let isMounted = true;

    // Generate thumbnail asynchronously
    generateThumbnail(originalFile.file).then((url) => {
      if (isMounted && url) {
        setThumbnailUrl(url);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [originalFile.file, originalFile.type, thumbnailUrl]);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: originalFile.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Get file icon based on file type
  const getFileIcon = () => {
    const type = originalFile.type;
    
    if (type.startsWith('image/')) {
      return (
        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    }
    
    if (type.startsWith('video/')) {
      return (
        <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      );
    }
    
    if (type.startsWith('audio/')) {
      return (
        <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
      );
    }
    
    if (type === 'application/pdf') {
      return (
        <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      );
    }
    
    // Default file icon
    return (
      <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    );
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      role="listitem"
      aria-label={`File: ${originalFile.originalName}, will be renamed to ${newFilename}${hasConflict ? ', has naming conflict' : ''}`}
      className={`
        bg-white border rounded-lg p-4 shadow-sm
        transition-all duration-200
        ${isDragging ? 'opacity-50 shadow-lg scale-105' : 'hover:shadow-md'}
        ${hasConflict ? 'border-red-500 bg-red-50' : 'border-gray-200'}
      `}
    >
      <div className="flex items-center gap-4">
        {/* Drag Handle */}
        <button
          {...attributes}
          {...listeners}
          type="button"
          className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded p-1"
          aria-label={`Drag to reorder ${originalFile.originalName}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </button>

        {/* File Icon or Thumbnail */}
        <div className="flex-shrink-0" aria-hidden="true">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt=""
              className="w-12 h-12 object-cover rounded"
            />
          ) : (
            getFileIcon()
          )}
        </div>

        {/* File Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col gap-1">
            {/* Original Filename */}
            <div className="text-sm text-gray-500 truncate" title={originalFile.originalName}>
              {originalFile.originalName}
            </div>
            
            {/* Arrow */}
            <div className="text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
            
            {/* New Filename */}
            <div 
              className={`text-sm font-medium truncate ${hasConflict ? 'text-red-600' : 'text-gray-900'}`}
              title={newFilename}
            >
              {newFilename}
            </div>
          </div>
          
          {/* File Size */}
          <div className="text-xs text-gray-400 mt-1">
            {formatFileSize(originalFile.size)}
          </div>
          
          {/* Conflict Warning */}
          {hasConflict && (
            <div className="text-xs text-red-600 mt-1 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>Naming conflict</span>
            </div>
          )}
        </div>

        {/* Remove Button */}
        <button
          type="button"
          onClick={() => onRemove(originalFile.id)}
          className="flex-shrink-0 text-gray-400 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 rounded p-1 transition-colors"
          aria-label={`Remove ${originalFile.originalName}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// Memoize FileCard to prevent unnecessary re-renders
export const FileCard = memo(FileCardComponent);
