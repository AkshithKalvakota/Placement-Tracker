import Company from '../models/Company.js';

const CHANGEABLE_FIELDS = ['name', 'date', 'time', 'result'];

export async function addRound(req, res) {
  const { name, date, time, result } = req.body ?? {};
  req.company.rounds.push({ name, date, time, result });
  await req.company.save();
  res.status(201).json(req.company);
}

// Change a round's type, date, time or result. Only the fields that were sent are changed.
export async function updateRound(req, res) {
  for (const field of CHANGEABLE_FIELDS) {
    if (req.body?.[field] !== undefined) req.round[field] = req.body[field];
  }
  await req.company.save();
  res.json(req.company);
}

export async function deleteRound(req, res) {
  req.round.deleteOne();
  await req.company.save();
  res.status(204).end();
}

// Every round still to come, across all companies, soonest first.
export async function listUpcomingRounds(req, res) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const companies = await Company.find({ 'rounds.result': 'Upcoming' });
  const upcoming = companies.flatMap((company) =>
    company.rounds
      .filter((round) => round.result === 'Upcoming' && round.date >= today)
      .map((round) => ({
        roundId: round._id,
        companyId: company._id,
        company: company.name,
        role: company.role,
        name: round.name,
        date: round.date,
        time: round.time,
      }))
  );

  upcoming.sort((a, b) => a.date - b.date || a.time.localeCompare(b.time));
  res.json(upcoming);
}
