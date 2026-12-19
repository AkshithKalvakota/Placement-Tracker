// Google Calendar wants dates like 20270106, or 20270106T101000 with a time.
function compact(date) {
  return date.toISOString().slice(0, 19).replace(/[-:]/g, '');
}

// A link that opens Google Calendar with the round already filled in.
export function calendarLink(round) {
  const start = new Date(`${round.date.slice(0, 10)}T${round.time || '00:00'}:00Z`);
  const end = new Date(start);

  if (round.time) end.setUTCHours(end.getUTCHours() + 1); // one hour long
  else end.setUTCDate(end.getUTCDate() + 1); // no time: an all-day event

  const length = round.time ? 15 : 8;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${round.company}: ${round.name} round`,
    dates: `${compact(start).slice(0, length)}/${compact(end).slice(0, length)}`,
    details: round.role,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
