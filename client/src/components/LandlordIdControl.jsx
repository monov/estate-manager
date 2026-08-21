import { useState } from 'react'
import { useSettings } from '../context/SettingsContext'

// The API has no /landlords route to pick from, so this is a stand-in:
// a single ID the person pastes in once and every new property reuses.
export default function LandlordIdControl() {
  const { landlordId, setLandlordId } = useSettings()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(landlordId)

  function save(e) {
    e.preventDefault()
    setLandlordId(draft.trim())
    setOpen(false)
  }

  return (
    <div className="landlord-control">
      <button
        type="button"
        className="landlord-control__trigger"
        onClick={() => {
          setDraft(landlordId)
          setOpen((v) => !v)
        }}
      >
        <span className="landlord-control__dot" data-set={Boolean(landlordId)} />
        Landlord ID
      </button>
      {open && (
        <form className="landlord-control__popover" onSubmit={save}>
          <label htmlFor="landlord-id-input">Default landlord ID</label>
          <input
            id="landlord-id-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g. a landlord UUID"
            autoComplete="off"
          />
          <p className="landlord-control__hint">
            Used to fill new property forms. Stored only in this browser.
          </p>
          <div className="form-actions form-actions--compact">
            <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--brass">
              Save
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
