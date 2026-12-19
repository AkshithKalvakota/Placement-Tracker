import Company from '../models/Company.js';

// Runs before any route with :id. Finds the company, or stops with a 404.
export async function loadCompany(req, res, next) {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ error: 'Company not found' });

  req.company = company;
  next();
}

// Runs after loadCompany on any route with :roundId.
export function loadRound(req, res, next) {
  const round = req.company.rounds.id(req.params.roundId);
  if (!round) return res.status(404).json({ error: 'Round not found' });

  req.round = round;
  next();
}
