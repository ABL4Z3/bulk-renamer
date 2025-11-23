import { useFileRenamer } from './hooks/useFileRenamer'
import { useToast } from './hooks/useToast'
import { FileUploadZone } from './components/FileUploadZone'
import { NamingPatternInput } from './components/NamingPatternInput'
import { CaseTransformSelector } from './components/CaseTransformSelector'
import { FileList } from './components/FileList'
import { PreviewPanel } from './components/PreviewPanel'
import { RenameButton } from './components/RenameButton'
import { ToastContainer } from './components/ToastContainer'

function App() {
  const { toasts, removeToast, showSuccess, showError } = useToast();
  
  const {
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
  } = useFileRenamer({
    onSuccess: showSuccess,
    onError: showError,
  });

  // Determine if the download button should be disabled
  const isDownloadDisabled = 
    files.length === 0 || 
    !namingConfig.pattern || 
    namingConfig.pattern.trim() === '' ||
    renamedFiles.some(rf => rf.hasConflict);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <svg 
              className="w-8 h-8 text-blue-600" 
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
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Bulk File Renamer
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Upload, rename, and download files in bulk with custom patterns
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" role="main">
        <div className="space-y-8">
          {/* File Upload Section */}
          <section aria-label="File upload">
            <FileUploadZone onFilesAdded={addFiles} />
          </section>

          {/* Configuration Section */}
          {files.length > 0 && (
            <section className="bg-white border border-gray-200 rounded-lg shadow-sm p-6" aria-label="Naming configuration">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Naming Configuration
              </h2>
              <div className="space-y-6">
                <NamingPatternInput
                  value={namingConfig.pattern}
                  onChange={updatePattern}
                  error={errors.find(e => e.includes('pattern'))}
                />
                <CaseTransformSelector
                  value={namingConfig.caseTransform}
                  onChange={updateCaseTransform}
                />
              </div>
            </section>
          )}

          {/* File List Section */}
          {files.length > 0 && (
            <section className="bg-white border border-gray-200 rounded-lg shadow-sm p-6" aria-label="Uploaded files">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Files ({files.length})
              </h2>
              <FileList
                renamedFiles={renamedFiles}
                onRemove={removeFile}
                onReorder={reorderFiles}
              />
            </section>
          )}

          {/* Preview Section */}
          {files.length > 0 && (
            <section aria-label="Rename preview">
              <PreviewPanel
                renamedFiles={renamedFiles}
                errors={errors}
              />
            </section>
          )}

          {/* Download Button Section */}
          {files.length > 0 && (
            <section className="flex justify-center" aria-label="Download">
              <RenameButton
                onGenerateZip={generateZip}
                isGeneratingZip={isGeneratingZip}
                isDisabled={isDownloadDisabled}
              />
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
          <p>Bulk File Renamer - Rename multiple files with ease</p>
        </div>
      </footer>
    </div>
  )
}

export default App
