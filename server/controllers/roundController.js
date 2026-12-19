import Company from '../models/Company.js';

export async function addRound(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ error: 'Company not found' });

  const { name, date, result } = req.body ?? {};
  company.rounds.push({ name, date, result });
  await company.save();
  res.status(201).json(company);
}

export async function updateRoundResult(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ error: 'Company not found' });

  const round = company.rounds.id(req.params.roundId);
  if (!round) return res.status(404).json({ error: 'Round not found' });

  round.result = req.body?.result;
  await company.save();
  res.json(company);
}

export async function deleteRound(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ error: 'Company not found' });

  const round = company.rounds.id(req.params.roundId);
  if (!round) return res.status(404).json({ error: 'Round not found' });

  round.deleteOne();
  await company.save();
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
      }))
  );

  upcoming.sort((a, b) => a.date - b.date);
  res.json(upcoming);
}
