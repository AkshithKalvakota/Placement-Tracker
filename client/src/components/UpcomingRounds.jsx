import { formatDate } from '../formatDate.js';

export default function UpcomingRounds({ rounds }) {
  return (
    <aside className="panel upcoming">
      <h2>Upcoming rounds</h2>
      {rounds.length === 0 && <p className="muted">Nothing scheduled.</p>}
      <ol>
        {rounds.map((round) => (
          <li key={round.roundId}>
            <time dateTime={round.date}>{formatDate(round.date)}</time>
            <strong>{round.company}</strong>
            <span>{round.name}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}
