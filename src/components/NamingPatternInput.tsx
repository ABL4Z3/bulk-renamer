import { useState, useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';

interface NamingPatternInputProps {
  value: string;
  onChange: (pattern: string) => void;
  error?: string;
}

export function NamingPatternInput({ value, onChange, error }: NamingPatternInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync local value with prop value when it changes externally
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);

    // Clear existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new timer to call onChange after 300ms
    debounceTimerRef.current = setTimeout(() => {
      onChange(newValue);
    }, 300);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const isEmpty = !localValue || localValue.trim() === '';

  return (
    <div className="w-full">
      <label htmlFor="naming-pattern" className="block text-sm font-medium text-gray-700 mb-2">
        Naming Pattern
      </label>
      
      <input
        id="naming-pattern"
        type="text"
        value={localValue}
        onChange={handleChange}
        placeholder="e.g., {Name}_{Number} or photo-{Number}"
        className={`
          w-full px-4 py-2 border rounded-lg
          focus:outline-none focus:ring-2 focus:ring-blue-500
          transition-colors duration-200
          ${isEmpty ? 'border-red-300 bg-red-50' : 'border-gray-300'}
          ${error ? 'border-red-500' : ''}
        `}
        aria-label="Naming pattern input"
        aria-invalid={isEmpty || !!error}
        aria-describedby={isEmpty || error ? 'pattern-error pattern-help' : 'pattern-help'}
      />
      
      <div className="mt-2 space-y-1">
        <p id="pattern-help" className="text-xs text-gray-500">
          Available placeholders: <code className="bg-gray-100 px-1 py-0.5 rounded">{'{Name}'}</code> (original filename), <code className="bg-gray-100 px-1 py-0.5 rounded">{'{Number}'}</code> (sequential number), <code className="bg-gray-100 px-1 py-0.5 rounded">{'{Date}'}</code> (current date), <code className="bg-gray-100 px-1 py-0.5 rounded">{'{Time}'}</code> (current time)
        </p>
        
        {isEmpty && (
          <p id="pattern-error" className="text-xs text-red-600" role="alert">
            Pattern cannot be empty
          </p>
        )}
        
        {error && !isEmpty && (
          <p id="pattern-error" className="text-xs text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
