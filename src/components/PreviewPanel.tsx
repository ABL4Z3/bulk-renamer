import type { RenamedFile } from '../types';

interface PreviewPanelProps {
  renamedFiles: RenamedFile[];
  errors: string[];
}

export function PreviewPanel({ renamedFiles, errors }: PreviewPanelProps) {
  const fileCount = renamedFiles.length;
  const conflictCount = renamedFiles.filter(rf => rf.hasConflict).length;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Preview
        </h2>
        <div className="flex items-center gap-4 text-sm text-gray-600" role="status" aria-live="polite">
          <span aria-label={`${fileCount} ${fileCount === 1 ? 'file' : 'files'} uploaded`}>
            {fileCount} {fileCount === 1 ? 'file' : 'files'}
          </span>
          {conflictCount > 0 && (
            <span className="text-red-600 font-medium flex items-center gap-1" role="alert">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span aria-label={`${conflictCount} naming ${conflictCount === 1 ? 'conflict' : 'conflicts'} detected`}>
                {conflictCount} {conflictCount === 1 ? 'conflict' : 'conflicts'}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg" role="alert" aria-live="assertive">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800 mb-1">
                {errors.length === 1 ? 'Error' : 'Errors'}
              </h3>
              <ul className="text-sm text-red-700 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* File Mappings Table */}
      {fileCount === 0 ? (
        <div className="text-center py-12 text-gray-500" role="status">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm">No files to preview</p>
          <p className="text-xs mt-1">Upload files to see the preview</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table" aria-label="File rename preview">
            <thead>
              <tr className="border-b border-gray-200">
                <th scope="col" className="text-left py-3 px-4 font-medium text-gray-700 w-12">#</th>
                <th scope="col" className="text-left py-3 px-4 font-medium text-gray-700">Original Name</th>
                <th scope="col" className="text-center py-3 px-2 font-medium text-gray-700 w-12">
                  <span className="sr-only">Arrow indicating rename</span>
                  <svg className="w-5 h-5 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </th>
                <th scope="col" className="text-left py-3 px-4 font-medium text-gray-700">New Name</th>
              </tr>
            </thead>
            <tbody>
              {renamedFiles.map((renamedFile, index) => (
                <tr
                  key={renamedFile.originalFile.id}
                  className={`
                    border-b border-gray-100 last:border-b-0
                    ${renamedFile.hasConflict ? 'bg-red-50' : 'hover:bg-gray-50'}
                    transition-colors
                  `}
                >
                  <td className="py-3 px-4 text-gray-500">
                    {index + 1}
                  </td>
                  <td className="py-3 px-4 text-gray-700">
                    <div className="flex items-center gap-2">
                      <span className="truncate max-w-xs" title={renamedFile.originalFile.originalName}>
                        {renamedFile.originalFile.originalName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <svg className="w-4 h-4 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span 
                        className={`
                          truncate max-w-xs font-medium
                          ${renamedFile.hasConflict ? 'text-red-600' : 'text-gray-900'}
                        `}
                        title={renamedFile.newFilename}
                      >
                        {renamedFile.newFilename}
                      </span>
                      {renamedFile.hasConflict && (
                        <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-label="Warning: naming conflict">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
