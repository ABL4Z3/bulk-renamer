/**
 * Naming service for pattern parsing and filename generation
 */

/**
 * Placeholder types that can be used in naming patterns
 */
export type Placeholder = '{Name}' | '{Number}' | '{Date}' | '{Time}';

/**
 * Result of parsing a pattern string
 */
export interface ParsedPattern {
  /** Array of pattern segments (text or placeholders) */
  segments: string[];
  /** Whether the pattern contains {Name} placeholder */
  hasNamePlaceholder: boolean;
  /** Whether the pattern contains {Number} placeholder */
  hasNumberPlaceholder: boolean;
  /** Whether the pattern contains {Date} placeholder */
  hasDatePlaceholder: boolean;
  /** Whether the pattern contains {Time} placeholder */
  hasTimePlaceholder: boolean;
}

/**
 * Extracts the file extension from a filename
 * Returns the extension including the dot (e.g., '.jpg')
 * Returns empty string if no extension is found
 * 
 * Examples:
 * - "photo.jpg" -> ".jpg"
 * - "document.tar.gz" -> ".gz"
 * - "README" -> ""
 * - ".gitignore" -> ""
 */
export function extractExtension(filename: string): string {
  // Handle edge cases
  if (!filename || filename.trim() === '') {
    return '';
  }

  // Find the last dot in the filename
  const lastDotIndex = filename.lastIndexOf('.');
  
  // No extension if:
  // - No dot found
  // - Dot is at the start (hidden file like .gitignore)
  // - Dot is at the end
  if (lastDotIndex <= 0 || lastDotIndex === filename.length - 1) {
    return '';
  }

  return filename.substring(lastDotIndex);
}

/**
 * Parses a naming pattern to identify placeholders
 * Recognizes {Name}, {Number}, {Date}, and {Time} placeholders
 * 
 * Examples:
 * - "{Name}_{Number}" -> segments: ["{Name}", "_", "{Number}"], hasName: true, hasNumber: true
 * - "photo_{Number}" -> segments: ["photo_", "{Number}"], hasName: false, hasNumber: true
 * - "{Name}_{Date}" -> segments: ["{Name}", "_", "{Date}"], hasName: true, hasDate: true
 */
export function parsePattern(pattern: string): ParsedPattern {
  const segments: string[] = [];
  let hasNamePlaceholder = false;
  let hasNumberPlaceholder = false;
  let hasDatePlaceholder = false;
  let hasTimePlaceholder = false;

  // Regular expression to match placeholders
  const placeholderRegex = /\{(Name|Number|Date|Time)\}/g;
  let lastIndex = 0;
  let match;

  while ((match = placeholderRegex.exec(pattern)) !== null) {
    // Add text before the placeholder
    if (match.index > lastIndex) {
      segments.push(pattern.substring(lastIndex, match.index));
    }

    // Add the placeholder
    const placeholder = match[0];
    segments.push(placeholder);

    // Track which placeholders we found
    if (placeholder === '{Name}') {
      hasNamePlaceholder = true;
    } else if (placeholder === '{Number}') {
      hasNumberPlaceholder = true;
    } else if (placeholder === '{Date}') {
      hasDatePlaceholder = true;
    } else if (placeholder === '{Time}') {
      hasTimePlaceholder = true;
    }

    lastIndex = match.index + match[0].length;
  }

  // Add any remaining text after the last placeholder
  if (lastIndex < pattern.length) {
    segments.push(pattern.substring(lastIndex));
  }

  // If no placeholders were found, the entire pattern is one segment
  if (segments.length === 0) {
    segments.push(pattern);
  }

  return {
    segments,
    hasNamePlaceholder,
    hasNumberPlaceholder,
    hasDatePlaceholder,
    hasTimePlaceholder,
  };
}

/**
 * Generates a filename by replacing placeholders in a pattern
 * 
 * @param pattern - The naming pattern with placeholders
 * @param originalName - The original filename (without extension) to use for {Name}
 * @param number - The number to use for {Number} placeholder
 * @param numberPadding - Number of digits for padding (e.g., 3 -> 001)
 * @param extension - The file extension to append (should include the dot)
 * @returns The generated filename with extension
 * 
 * Examples:
 * - pattern: "{Name}_{Number}", name: "photo", number: 1, padding: 3, ext: ".jpg" -> "photo_001.jpg"
 * - pattern: "IMG_{Number}", name: "vacation", number: 5, padding: 2, ext: ".png" -> "IMG_05.png"
 * - pattern: "{Name}_{Date}", name: "doc", number: 1, padding: 0, ext: ".pdf" -> "doc_2024-01-15.pdf"
 * - pattern: "{Name}_{Time}", name: "log", number: 1, padding: 0, ext: ".txt" -> "log_14-30-45.txt"
 */
export function generateFilename(
  pattern: string,
  originalName: string,
  number: number,
  numberPadding: number,
  extension: string
): string {
  const parsed = parsePattern(pattern);
  
  // Get current date and time
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  const dateString = `${year}-${month}-${day}`;
  const timeString = `${hours}-${minutes}-${seconds}`;
  
  // Build the filename by replacing placeholders
  let result = '';
  
  for (const segment of parsed.segments) {
    if (segment === '{Name}') {
      result += originalName;
    } else if (segment === '{Number}') {
      // Pad the number with leading zeros
      const paddedNumber = number.toString().padStart(numberPadding, '0');
      result += paddedNumber;
    } else if (segment === '{Date}') {
      result += dateString;
    } else if (segment === '{Time}') {
      result += timeString;
    } else {
      // Regular text segment
      result += segment;
    }
  }

  // Append the extension
  return result + extension;
}
