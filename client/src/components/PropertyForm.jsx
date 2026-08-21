import { useState } from 'react'

const PROPERTY_TYPES = [
  'apartment_building',
  'single_family',
  'townhouse',
  'condo',
  'commercial',
  'mixed_use',
]

const COUNTRIES = ['Uzbekistan', 'Kazakhstan', 'Kyrgyzstan', 'Tajikistan', 'Turkmenistan']

export default function PropertyForm({ initial, defaultLandlordId, submitting, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    landlord_id: initial?.landlord_id || defaultLandlordId || '',
    name: initial?.name || '',
    address_line1: initial?.address_line1 || '',
    address_line2: initial?.address_line2 || '',
    city: initial?.city || '',
    state_region: initial?.state_region || '',
    postal_code: initial?.postal_code || '',
    country: initial?.country || 'Uzbekistan',
    property_type: initial?.property_type || 'apartment_building',
    year_built: initial?.year_built ?? '',
    notes: initial?.notes || '',
  }))

  const isEdit = Boolean(initial)

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const payload = { ...values }
    payload.year_built = payload.year_built === '' ? null : Number(payload.year_built)
    for (const key of ['name', 'address_line2', 'state_region', 'postal_code', 'notes']) {
      if (payload[key] === '') payload[key] = null
    }
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit} className="ledger-form">
      {!isEdit && (
        <div className="field">
          <label htmlFor="landlord_id">Landlord ID *</label>
          <input
            id="landlord_id"
            required
            value={values.landlord_id}
            onChange={(e) => update('landlord_id', e.target.value)}
            placeholder="Owning landlord's ID"
          />
        </div>
      )}

      <div className="field">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="e.g. Chilonzor Court"
        />
      </div>

      <div className="field-row">
        <div className="field field--grow">
          <label htmlFor="address_line1">Address line 1 *</label>
          <input
            id="address_line1"
            required
            value={values.address_line1}
            onChange={(e) => update('address_line1', e.target.value)}
          />
        </div>
        <div className="field field--grow">
          <label htmlFor="address_line2">Address line 2</label>
          <input
            id="address_line2"
            value={values.address_line2}
            onChange={(e) => update('address_line2', e.target.value)}
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field field--grow">
          <label htmlFor="city">City *</label>
          <input
            id="city"
            required
            value={values.city}
            onChange={(e) => update('city', e.target.value)}
          />
        </div>
        <div className="field field--grow">
          <label htmlFor="state_region">State / region</label>
          <input
            id="state_region"
            value={values.state_region}
            onChange={(e) => update('state_region', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="postal_code">Postal code</label>
          <input
            id="postal_code"
            value={values.postal_code}
            onChange={(e) => update('postal_code', e.target.value)}
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field field--grow">
          <label htmlFor="country">Country</label>
          <input
            id="country"
            list="country-options"
            value={values.country}
            onChange={(e) => update('country', e.target.value)}
          />
          <datalist id="country-options">
            {COUNTRIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div className="field field--grow">
          <label htmlFor="property_type">Property type</label>
          <input
            id="property_type"
            list="property-type-options"
            value={values.property_type}
            onChange={(e) => update('property_type', e.target.value)}
          />
          <datalist id="property-type-options">
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
        <div className="field">
          <label htmlFor="year_built">Year built</label>
          <input
            id="year_built"
            type="number"
            inputMode="numeric"
            value={values.year_built}
            onChange={(e) => update('year_built', e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          rows={3}
          value={values.notes}
          onChange={(e) => update('notes', e.target.value)}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn--brass" disabled={submitting}>
          {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add property'}
        </button>
      </div>
    </form>
  )
}
