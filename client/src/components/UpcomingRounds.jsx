import { calendarLink } from '../calendarLink.js';
import { formatDateTime } from '../formatDate.js';

export default function UpcomingRounds({ rounds }) {
  return (
    <aside className="panel upcoming">
      <h2>Upcoming rounds</h2>
      {rounds.length === 0 && <p className="muted">Nothing scheduled.</p>}
      <ol>
        {rounds.map((round) => (
          <li key={round.roundId}>
            <span className="muted">{formatDateTime(round)}</span>
            <strong>{round.company}</strong>
            <span>{round.name}</span>
            <a href={calendarLink(round)} target="_blank" rel="noreferrer">Add to calendar</a>
          </li>
        ))}
      </ol>
    </aside>
  );
}
