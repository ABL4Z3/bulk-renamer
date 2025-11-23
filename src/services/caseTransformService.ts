/**
 * Case transformation service for filename manipulation
 */

/**
 * Converts a string to kebab-case (lowercase with hyphens)
 * Examples:
 * - "Hello World" -> "hello-world"
 * - "myFileName" -> "my-file-name"
 * - "some_mixed-Case" -> "some-mixed-case"
 */
export function toKebabCase(input: string): string {
  return input
    // Replace underscores with spaces
    .replace(/_/g, ' ')
    // Insert space before capital letters (for camelCase)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    // Replace multiple spaces/hyphens with single space
    .replace(/[\s-]+/g, ' ')
    // Trim and convert to lowercase
    .trim()
    .toLowerCase()
    // Replace spaces with hyphens
    .replace(/\s+/g, '-');
}

/**
 * Converts a string to camelCase (first word lowercase, subsequent words capitalized)
 * Examples:
 * - "Hello World" -> "helloWorld"
 * - "my-file-name" -> "myFileName"
 * - "some_mixed_case" -> "someMixedCase"
 */
export function toCamelCase(input: string): string {
  return input
    // Replace underscores and hyphens with spaces
    .replace(/[_-]/g, ' ')
    // Split on spaces and capital letters
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    // Normalize spaces
    .replace(/\s+/g, ' ')
    .trim()
    // Split into words
    .split(' ')
    // Convert to camelCase
    .map((word, index) => {
      const lowerWord = word.toLowerCase();
      if (index === 0) {
        return lowerWord;
      }
      return lowerWord.charAt(0).toUpperCase() + lowerWord.slice(1);
    })
    .join('');
}

/**
 * Converts a string to snake_case (lowercase with underscores)
 * Examples:
 * - "Hello World" -> "hello_world"
 * - "myFileName" -> "my_file_name"
 * - "some-mixed-Case" -> "some_mixed_case"
 */
export function toSnakeCase(input: string): string {
  return input
    // Replace hyphens with spaces
    .replace(/-/g, ' ')
    // Insert space before capital letters (for camelCase)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    // Replace multiple spaces/underscores with single space
    .replace(/[\s_]+/g, ' ')
    // Trim and convert to lowercase
    .trim()
    .toLowerCase()
    // Replace spaces with underscores
    .replace(/\s+/g, '_');
}
