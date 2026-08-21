import { useState } from 'react'

export default function TenantForm({ initial, submitting, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    first_name: initial?.first_name || '',
    last_name: initial?.last_name || '',
    email: initial?.email || '',
    phone: initial?.phone || '',
    national_id: initial?.national_id || '',
    emergency_contact_name: initial?.emergency_contact_name || '',
    emergency_contact_phone: initial?.emergency_contact_phone || '',
    notes: initial?.notes || '',
  }))

  const isEdit = Boolean(initial)

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const payload = { ...values }
    for (const key of [
      'email',
      'phone',
      'national_id',
      'emergency_contact_name',
      'emergency_contact_phone',
      'notes',
    ]) {
      if (payload[key] === '') payload[key] = null
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit} className="ledger-form">
      <div className="field-row">
        <div className="field field--grow">
          <label htmlFor="first_name">First name *</label>
          <input
            id="first_name"
            required
            value={values.first_name}
            onChange={(e) => update('first_name', e.target.value)}
          />
        </div>
        <div className="field field--grow">
          <label htmlFor="last_name">Last name *</label>
          <input
            id="last_name"
            required
            value={values.last_name}
            onChange={(e) => update('last_name', e.target.value)}
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field field--grow">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
          />
        </div>
        <div className="field field--grow">
          <label htmlFor="phone">Phone</label>
          <input
            id="phone"
            type="tel"
            value={values.phone}
            onChange={(e) => update('phone', e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="national_id">National ID</label>
        <input
          id="national_id"
          value={values.national_id}
          onChange={(e) => update('national_id', e.target.value)}
        />
      </div>

      <div className="field-row">
        <div className="field field--grow">
          <label htmlFor="emergency_contact_name">Emergency contact name</label>
          <input
            id="emergency_contact_name"
            value={values.emergency_contact_name}
            onChange={(e) => update('emergency_contact_name', e.target.value)}
          />
        </div>
        <div className="field field--grow">
          <label htmlFor="emergency_contact_phone">Emergency contact phone</label>
          <input
            id="emergency_contact_phone"
            type="tel"
            value={values.emergency_contact_phone}
            onChange={(e) => update('emergency_contact_phone', e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="tenant-notes">Notes</label>
        <textarea
          id="tenant-notes"
          rows={2}
          value={values.notes}
          onChange={(e) => update('notes', e.target.value)}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn--brass" disabled={submitting}>
          {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add tenant'}
        </button>
      </div>
    </form>
  )
}
