/**
 * Formats an ISO date into a readable editorial format (e.g., 'Oct 22, 2026')
 */
export function formatDate(dateString) {
  if (!dateString) return 'Unpublished';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Recently';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

/**
 * Calculates estimated reading time in minutes based on ~200 words/min
 */
export function estimateReadingTime(content) {
  if (!content) return 1;
  const wordCount = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}
