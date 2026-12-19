import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Round name is required'],
    enum: ['Test', 'GD', 'Technical', 'HR'],
  },
  date: { type: Date, required: [true, 'Round date is required'] },
  time: {
    type: String,
    default: '', // optional: companies often announce the time later
    match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Round time must look like 14:30'],
  },
  result: {
    type: String,
    enum: ['Upcoming', 'Cleared', 'Rejected'],
    default: 'Upcoming',
  },
});

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Company name is required'], trim: true },
    role: { type: String, required: [true, 'Role is required'], trim: true },
    packageLpa: { type: Number, min: [0, 'Package cannot be negative'] },
    location: { type: String, trim: true },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    appliedOn: Date,
    notes: String,
    rounds: [roundSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Company', companySchema);
