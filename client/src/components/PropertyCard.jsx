import { useEffect, useState } from 'react'
import { propertiesApi } from '../api/properties'
import { formatCurrency, propertyAddress } from '../utils/format'
import Spinner from './Spinner'
import EmptyState from './EmptyState'

const TYPE_LABELS = {
  apartment_building: 'Apartment building',
  single_family: 'Single family',
  townhouse: 'Townhouse',
  condo: 'Condo',
  commercial: 'Commercial',
  mixed_use: 'Mixed use',
}

export default function PropertyCard({
  property,
  version,
  onEdit,
  onDelete,
  onAddUnit,
  onEditUnit,
  onDeleteUnit,
}) {
  const [expanded, setExpanded] = useState(false)
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!expanded) return
    let cancelled = false
    setLoading(true)
    setError(null)
    propertiesApi
      .listUnits(property.id)
      .then((data) => !cancelled && setUnits(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [expanded, property.id, version])

  return (
    <div className="ledger-entry">
      <button
        type="button"
        className="ledger-entry__header"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <span className={`ledger-entry__chevron ${expanded ? 'is-open' : ''}`}>▸</span>
        <div className="ledger-entry__heading">
          <p className="ledger-entry__name">{property.name || propertyAddress(property)}</p>
          <p className="ledger-entry__address">{propertyAddress(property)}</p>
        </div>
        <span className="ledger-entry__type">
          {TYPE_LABELS[property.property_type] || property.property_type}
        </span>
      </button>

      <div className="ledger-entry__actions">
        <button type="button" className="link-btn" onClick={() => onAddUnit(property)}>
          + Unit
        </button>
        <button type="button" className="link-btn" onClick={() => onEdit(property)}>
          Edit
        </button>
        <button type="button" className="link-btn link-btn--danger" onClick={() => onDelete(property)}>
          Delete
        </button>
      </div>

      {expanded && (
        <div className="ledger-entry__body">
          {loading && <Spinner label="Loading units…" />}
          {!loading && error && <p className="form-error">{error}</p>}
          {!loading && !error && units.length === 0 && (
            <EmptyState
              title="No units on this property yet"
              message="Add the first unit to start tracking rent and occupancy."
              actionLabel="Add unit"
              onAction={() => onAddUnit(property)}
            />
          )}
          {!loading && !error && units.length > 0 && (
            <table className="units-table">
              <thead>
                <tr>
                  <th>Unit</th>
                  <th>Floor</th>
                  <th>Beds / Baths</th>
                  <th>Sqft</th>
                  <th className="align-right">Rent</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {units.map((unit) => (
                  <tr key={unit.id}>
                    <td>{unit.unit_number}</td>
                    <td>{unit.floor ?? '—'}</td>
                    <td>
                      {unit.bedrooms ?? '—'} bd / {unit.bathrooms ?? '—'} ba
                    </td>
                    <td>{unit.square_footage ?? '—'}</td>
                    <td className="align-right mono">
                      {formatCurrency(unit.base_rent, unit.currency)}
                    </td>
                    <td className="units-table__actions">
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onEditUnit(property, unit)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="link-btn link-btn--danger"
                        onClick={() => onDeleteUnit(property, unit)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
