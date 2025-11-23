import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { RenamedFile } from '../types';
import { FileCard } from './FileCard';

interface FileListProps {
  renamedFiles: RenamedFile[];
  onRemove: (fileId: string) => void;
  onReorder: (fileIds: string[]) => void;
}

export function FileList({ renamedFiles, onRemove, onReorder }: FileListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = renamedFiles.findIndex(
        (rf) => rf.originalFile.id === active.id
      );
      const newIndex = renamedFiles.findIndex(
        (rf) => rf.originalFile.id === over.id
      );

      const reorderedFiles = arrayMove(renamedFiles, oldIndex, newIndex);
      const newOrder = reorderedFiles.map((rf) => rf.originalFile.id);
      onReorder(newOrder);
    }
  };

  // Empty state
  if (renamedFiles.length === 0) {
    return (
      <div className="text-center py-12 px-4" role="status" aria-live="polite">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No files</h3>
        <p className="mt-1 text-sm text-gray-500">
          Upload files to get started with renaming
        </p>
      </div>
    );
  }

  const fileIds = renamedFiles.map((rf) => rf.originalFile.id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements: {
          onDragStart({ active }) {
            const file = renamedFiles.find(rf => rf.originalFile.id === active.id);
            return `Picked up file ${file?.originalFile.originalName}. Use arrow keys to move, space to drop.`;
          },
          onDragOver({ active, over }) {
            if (over) {
              const activeFile = renamedFiles.find(rf => rf.originalFile.id === active.id);
              const overFile = renamedFiles.find(rf => rf.originalFile.id === over.id);
              return `File ${activeFile?.originalFile.originalName} is over ${overFile?.originalFile.originalName}`;
            }
            return undefined;
          },
          onDragEnd({ active, over }) {
            const activeFile = renamedFiles.find(rf => rf.originalFile.id === active.id);
            if (over) {
              const overFile = renamedFiles.find(rf => rf.originalFile.id === over.id);
              return `File ${activeFile?.originalFile.originalName} was moved to position of ${overFile?.originalFile.originalName}`;
            }
            return `File ${activeFile?.originalFile.originalName} was dropped`;
          },
          onDragCancel({ active }) {
            const file = renamedFiles.find(rf => rf.originalFile.id === active.id);
            return `Moving ${file?.originalFile.originalName} was cancelled`;
          },
        },
      }}
    >
      <SortableContext items={fileIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-3" role="list" aria-label="Uploaded files list">
          {renamedFiles.map((renamedFile) => (
            <FileCard
              key={renamedFile.originalFile.id}
              renamedFile={renamedFile}
              onRemove={onRemove}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
