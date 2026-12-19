import { useState } from 'react';
import { STATUSES } from '../constants.js';

function toFormValues(company) {
  return {
    name: company?.name ?? '',
    role: company?.role ?? '',
    packageLpa: company?.packageLpa ?? '',
    location: company?.location ?? '',
    status: company?.status ?? 'Applied',
    appliedOn: company?.appliedOn?.slice(0, 10) ?? '',
    notes: company?.notes ?? '',
  };
}

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Company name is required';
  if (!values.role.trim()) errors.role = 'Role is required';
  if (values.packageLpa !== '' && Number(values.packageLpa) < 0) {
    errors.packageLpa = 'Package cannot be negative';
  }
  return errors;
}

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

// Used for both adding (company is null) and editing (company is the one to change).
export default function CompanyForm({ company, onSave, onCancel }) {
  const [values, setValues] = useState(toFormValues(company));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError('');
    try {
      await onSave({
        ...values,
        packageLpa: values.packageLpa === '' ? null : Number(values.packageLpa),
        appliedOn: values.appliedOn || null,
      });
    } catch (error) {
      setServerError(error.message);
      setSaving(false);
    }
  }

  return (
    <form className="panel company-form" onSubmit={handleSubmit} noValidate>
      <h2>{company ? `Edit ${company.name}` : 'Add a company'}</h2>
      {serverError && <p className="banner" role="alert">{serverError}</p>}

      <div className="form-grid">
        <Field label="Company name *" error={errors.name}>
          <input name="name" value={values.name} onChange={handleChange} autoFocus />
        </Field>
        <Field label="Role *" error={errors.role}>
          <input name="role" value={values.role} onChange={handleChange} />
        </Field>
        <Field label="Package (LPA)" error={errors.packageLpa}>
          <input name="packageLpa" type="number" step="0.1" value={values.packageLpa} onChange={handleChange} />
        </Field>
        <Field label="Location">
          <input name="location" value={values.location} onChange={handleChange} />
        </Field>
        <Field label="Status">
          <select name="status" value={values.status} onChange={handleChange}>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </Field>
        <Field label="Applied on">
          <input name="appliedOn" type="date" value={values.appliedOn} onChange={handleChange} />
        </Field>
      </div>
      <Field label="Notes">
        <textarea name="notes" rows="2" value={values.notes} onChange={handleChange} />
      </Field>

      <div className="actions">
        <button type="submit" className="primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
