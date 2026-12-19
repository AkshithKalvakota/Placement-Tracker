// Dates are stored as midnight UTC, so they are shown in UTC to keep the same day.
export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// "6 Jan 2027, 10:10 am", or only the date when the round has no time.
export function formatDateTime({ date, time }) {
  if (!time) return formatDate(date);
  const clock = new Date(`1970-01-01T${time}:00Z`).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  });
  return `${formatDate(date)}, ${clock}`;
}
