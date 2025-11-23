import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import { FileCard } from './FileCard';
import type { RenamedFile, UploadedFile } from '../types';

describe('FileCard', () => {
  const createMockUploadedFile = (overrides?: Partial<UploadedFile>): UploadedFile => ({
    id: 'test-file-1',
    file: new File(['content'], 'test.txt', { type: 'text/plain' }),
    originalName: 'test.txt',
    extension: '.txt',
    size: 1024,
    type: 'text/plain',
    order: 0,
    ...overrides,
  });

  const createMockRenamedFile = (overrides?: Partial<RenamedFile>): RenamedFile => ({
    originalFile: createMockUploadedFile(),
    newName: 'renamed_001',
    newFilename: 'renamed_001.txt',
    hasConflict: false,
    ...overrides,
  });

  it('should render file card with original and new filenames', () => {
    const renamedFile = createMockRenamedFile();
    const onRemove = vi.fn();

    render(
      <DndContext>
        <FileCard renamedFile={renamedFile} onRemove={onRemove} />
      </DndContext>
    );

    expect(screen.getByText('test.txt')).toBeInTheDocument();
    expect(screen.getByText('renamed_001.txt')).toBeInTheDocument();
  });

  it('should display conflict warning when hasConflict is true', () => {
    const renamedFile = createMockRenamedFile({ hasConflict: true });
    const onRemove = vi.fn();

    render(
      <DndContext>
        <FileCard renamedFile={renamedFile} onRemove={onRemove} />
      </DndContext>
    );

    expect(screen.getByText('Naming conflict')).toBeInTheDocument();
  });

  it('should call onRemove when remove button is clicked', () => {
    const renamedFile = createMockRenamedFile();
    const onRemove = vi.fn();

    render(
      <DndContext>
        <FileCard renamedFile={renamedFile} onRemove={onRemove} />
      </DndContext>
    );

    const removeButton = screen.getByLabelText('Remove test.txt');
    removeButton.click();

    expect(onRemove).toHaveBeenCalledWith('test-file-1');
  });

  it('should display file size in human-readable format', () => {
    const renamedFile = createMockRenamedFile({
      originalFile: createMockUploadedFile({ size: 2048 }),
    });
    const onRemove = vi.fn();

    render(
      <DndContext>
        <FileCard renamedFile={renamedFile} onRemove={onRemove} />
      </DndContext>
    );

    expect(screen.getByText('2.0 KB')).toBeInTheDocument();
  });

  it('should render thumbnail when thumbnailUrl is provided', () => {
    const renamedFile = createMockRenamedFile({
      originalFile: createMockUploadedFile({
        thumbnailUrl: 'https://example.com/thumb.jpg',
        originalName: 'image.jpg',
      }),
    });
    const onRemove = vi.fn();

    const { container } = render(
      <DndContext>
        <FileCard renamedFile={renamedFile} onRemove={onRemove} />
      </DndContext>
    );

    const thumbnail = container.querySelector('img');
    expect(thumbnail).toBeInTheDocument();
    expect(thumbnail).toHaveAttribute('src', 'https://example.com/thumb.jpg');
  });
});
