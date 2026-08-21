import { useState } from 'react'

const CURRENCIES = ['USD', 'UZS', 'EUR']

export default function UnitForm({ initial, submitting, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    unit_number: initial?.unit_number || '',
    floor: initial?.floor ?? '',
    bedrooms: initial?.bedrooms ?? '',
    bathrooms: initial?.bathrooms ?? '',
    square_footage: initial?.square_footage ?? '',
    base_rent: initial?.base_rent ?? '',
    currency: initial?.currency || 'USD',
    notes: initial?.notes || '',
  }))

  const isEdit = Boolean(initial)

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }))
  }

  function toNumberOrNull(v) {
    return v === '' ? null : Number(v)
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({
      unit_number: values.unit_number,
      floor: toNumberOrNull(values.floor),
      bedrooms: toNumberOrNull(values.bedrooms),
      bathrooms: toNumberOrNull(values.bathrooms),
      square_footage: toNumberOrNull(values.square_footage),
      base_rent: toNumberOrNull(values.base_rent),
      currency: values.currency || 'USD',
      notes: values.notes === '' ? null : values.notes,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="ledger-form">
      <div className="field-row">
        <div className="field field--grow">
          <label htmlFor="unit_number">Unit number *</label>
          <input
            id="unit_number"
            required
            value={values.unit_number}
            onChange={(e) => update('unit_number', e.target.value)}
            placeholder="e.g. 4B"
          />
        </div>
        <div className="field">
          <label htmlFor="floor">Floor</label>
          <input
            id="floor"
            type="number"
            value={values.floor}
            onChange={(e) => update('floor', e.target.value)}
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="bedrooms">Bedrooms</label>
          <input
            id="bedrooms"
            type="number"
            min="0"
            value={values.bedrooms}
            onChange={(e) => update('bedrooms', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="bathrooms">Bathrooms</label>
          <input
            id="bathrooms"
            type="number"
            min="0"
            step="0.5"
            value={values.bathrooms}
            onChange={(e) => update('bathrooms', e.target.value)}
          />
        </div>
        <div className="field field--grow">
          <label htmlFor="square_footage">Square footage</label>
          <input
            id="square_footage"
            type="number"
            min="0"
            value={values.square_footage}
            onChange={(e) => update('square_footage', e.target.value)}
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field field--grow">
          <label htmlFor="base_rent">Base rent</label>
          <input
            id="base_rent"
            type="number"
            min="0"
            step="0.01"
            value={values.base_rent}
            onChange={(e) => update('base_rent', e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="currency">Currency</label>
          <input
            id="currency"
            list="currency-options"
            value={values.currency}
            onChange={(e) => update('currency', e.target.value.toUpperCase())}
          />
          <datalist id="currency-options">
            {CURRENCIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="field">
        <label htmlFor="unit-notes">Notes</label>
        <textarea
          id="unit-notes"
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
          {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add unit'}
        </button>
      </div>
    </form>
  )
}
