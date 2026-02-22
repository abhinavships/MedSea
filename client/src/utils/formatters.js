import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function formatDate(date, formatStr = 'MMM d, yyyy') {
  if (!date) return '';
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  return format(parsed, formatStr);
}

export function formatDateTime(date) {
  return formatDate(date, 'MMM d, yyyy h:mm a');
}

export function formatRelativeTime(date) {
  if (!date) return '';
  const parsed = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(parsed, { 
    addSuffix: true 
});
}

export function formatName(firstName, lastName) {
  return [firstName, lastName].filter(Boolean).join(' ') || 'Unknown';
}