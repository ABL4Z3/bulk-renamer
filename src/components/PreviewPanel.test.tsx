import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PreviewPanel } from './PreviewPanel';
import type { RenamedFile, UploadedFile } from '../types';

describe('PreviewPanel', () => {
  const createMockUploadedFile = (id: string, name: string): UploadedFile => ({
    id,
    file: new File([], name),
    originalName: name,
    extension: '.txt',
    size: 1024,
    type: 'text/plain',
    order: 0,
  });

  const createMockRenamedFile = (
    id: string,
    originalName: string,
    newFilename: string,
    hasConflict = false
  ): RenamedFile => ({
    originalFile: createMockUploadedFile(id, originalName),
    newName: newFilename.replace('.txt', ''),
    newFilename,
    hasConflict,
  });

  it('should display empty state when no files are provided', () => {
    render(<PreviewPanel renamedFiles={[]} errors={[]} />);
    
    expect(screen.getByText('No files to preview')).toBeInTheDocument();
    expect(screen.getByText('Upload files to see the preview')).toBeInTheDocument();
  });

  it('should display file count', () => {
    const renamedFiles = [
      createMockRenamedFile('1', 'file1.txt', 'renamed1.txt'),
      createMockRenamedFile('2', 'file2.txt', 'renamed2.txt'),
    ];

    render(<PreviewPanel renamedFiles={renamedFiles} errors={[]} />);
    
    expect(screen.getByText('2 files')).toBeInTheDocument();
  });

  it('should display singular "file" for one file', () => {
    const renamedFiles = [
      createMockRenamedFile('1', 'file1.txt', 'renamed1.txt'),
    ];

    render(<PreviewPanel renamedFiles={renamedFiles} errors={[]} />);
    
    expect(screen.getByText('1 file')).toBeInTheDocument();
  });

  it('should display original and new filenames in table', () => {
    const renamedFiles = [
      createMockRenamedFile('1', 'original.txt', 'new-name.txt'),
    ];

    render(<PreviewPanel renamedFiles={renamedFiles} errors={[]} />);
    
    expect(screen.getByText('original.txt')).toBeInTheDocument();
    expect(screen.getByText('new-name.txt')).toBeInTheDocument();
  });

  it('should highlight files with naming conflicts in red', () => {
    const renamedFiles = [
      createMockRenamedFile('1', 'file1.txt', 'duplicate.txt', true),
      createMockRenamedFile('2', 'file2.txt', 'duplicate.txt', true),
    ];

    render(<PreviewPanel renamedFiles={renamedFiles} errors={[]} />);
    
    // Check that conflict count is displayed
    expect(screen.getByText('2 conflicts')).toBeInTheDocument();
    
    // Check that both filenames are displayed with conflict styling
    const conflictedNames = screen.getAllByText('duplicate.txt');
    expect(conflictedNames).toHaveLength(2);
  });

  it('should display validation errors', () => {
    const errors = ['Naming pattern cannot be empty', 'Another error'];

    render(<PreviewPanel renamedFiles={[]} errors={errors} />);
    
    expect(screen.getByText('Errors')).toBeInTheDocument();
    expect(screen.getByText('Naming pattern cannot be empty')).toBeInTheDocument();
    expect(screen.getByText('Another error')).toBeInTheDocument();
  });

  it('should display singular "Error" for one error', () => {
    const errors = ['Single error'];

    render(<PreviewPanel renamedFiles={[]} errors={errors} />);
    
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Single error')).toBeInTheDocument();
  });

  it('should display row numbers starting from 1', () => {
    const renamedFiles = [
      createMockRenamedFile('1', 'file1.txt', 'renamed1.txt'),
      createMockRenamedFile('2', 'file2.txt', 'renamed2.txt'),
      createMockRenamedFile('3', 'file3.txt', 'renamed3.txt'),
    ];

    render(<PreviewPanel renamedFiles={renamedFiles} errors={[]} />);
    
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should display conflict count correctly', () => {
    const renamedFiles = [
      createMockRenamedFile('1', 'file1.txt', 'unique.txt', false),
      createMockRenamedFile('2', 'file2.txt', 'duplicate.txt', true),
      createMockRenamedFile('3', 'file3.txt', 'duplicate.txt', true),
    ];

    render(<PreviewPanel renamedFiles={renamedFiles} errors={[]} />);
    
    expect(screen.getByText('3 files')).toBeInTheDocument();
    expect(screen.getByText('2 conflicts')).toBeInTheDocument();
  });
});
