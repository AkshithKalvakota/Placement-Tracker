import Company from '../models/Company.js';

const EDITABLE_FIELDS = ['name', 'role', 'packageLpa', 'location', 'status', 'appliedOn', 'notes'];

// Keep only the fields a user may change, so nobody can send _id or rounds here.
function pickEditable(body = {}) {
  return Object.fromEntries(
    Object.entries(body).filter(([key]) => EDITABLE_FIELDS.includes(key))
  );
}

// Treat the search text as plain text, not as a regex pattern.
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listCompanies(req, res) {
  const { status, q } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };

  const companies = await Company.find(filter).sort({ createdAt: -1 });
  res.json(companies);
}

export async function getCompany(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ error: 'Company not found' });
  res.json(company);
}

export async function createCompany(req, res) {
  const company = await Company.create(pickEditable(req.body));
  res.status(201).json(company);
}

export async function updateCompany(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ error: 'Company not found' });

  company.set(pickEditable(req.body));
  await company.save();
  res.json(company);
}

export async function deleteCompany(req, res) {
  const company = await Company.findByIdAndDelete(req.params.id);
  if (!company) return res.status(404).json({ error: 'Company not found' });
  res.status(204).end();
}
