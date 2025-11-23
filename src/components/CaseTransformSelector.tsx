import type { CaseTransform } from '../types';

interface CaseTransformSelectorProps {
  value: CaseTransform;
  onChange: (transform: CaseTransform) => void;
}

interface TransformOption {
  value: CaseTransform;
  label: string;
  example: string;
}

const transformOptions: TransformOption[] = [
  {
    value: 'none',
    label: 'None',
    example: 'My File Name',
  },
  {
    value: 'kebab-case',
    label: 'kebab-case',
    example: 'my-file-name',
  },
  {
    value: 'camelCase',
    label: 'camelCase',
    example: 'myFileName',
  },
  {
    value: 'snake_case',
    label: 'snake_case',
    example: 'my_file_name',
  },
];

export function CaseTransformSelector({ value, onChange }: CaseTransformSelectorProps) {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Case Transformation
      </label>
      
      <div 
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Case transformation options"
      >
        {transformOptions.map((option) => {
          const isSelected = value === option.value;
          
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`
                px-4 py-2 rounded-lg border-2 transition-all duration-200
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                ${
                  isSelected
                    ? 'bg-blue-500 text-white border-blue-500 shadow-md'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300 hover:bg-blue-50'
                }
              `}
              aria-pressed={isSelected}
              aria-label={`${option.label} transformation`}
            >
              <div className="flex flex-col items-start">
                <span className="font-medium text-sm">{option.label}</span>
                <span 
                  className={`text-xs mt-1 font-mono ${
                    isSelected ? 'text-blue-100' : 'text-gray-500'
                  }`}
                >
                  {option.example}
                </span>
              </div>
            </button>
          );
        })}
      </div>
      
      <p className="mt-2 text-xs text-gray-500">
        Select a case transformation to apply to the {'{Name}'} placeholder
      </p>
    </div>
  );
}
