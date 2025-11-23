interface RenameButtonProps {
  onGenerateZip: () => Promise<void>;
  isGeneratingZip: boolean;
  isDisabled: boolean;
}

export function RenameButton({ onGenerateZip, isGeneratingZip, isDisabled }: RenameButtonProps) {
  return (
    <button
      type="button"
      onClick={onGenerateZip}
      disabled={isDisabled || isGeneratingZip}
      className={`
        px-6 py-3 rounded-lg font-medium text-white
        transition-all duration-200
        flex items-center gap-2 justify-center
        min-w-[200px]
        ${
          isDisabled || isGeneratingZip
            ? 'bg-gray-300 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-md hover:shadow-lg'
        }
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
      `}
      aria-label={isGeneratingZip ? 'Generating zip file' : 'Download renamed files as zip'}
      aria-busy={isGeneratingZip}
    >
      {isGeneratingZip ? (
        <>
          {/* Loading Spinner */}
          <svg
            className="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Generating...</span>
        </>
      ) : (
        <>
          {/* Download Icon */}
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          <span>Download Zip</span>
        </>
      )}
    </button>
  );
}
