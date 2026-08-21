import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { portfolioApi } from '../api/portfolio'
import { formatCurrency } from '../utils/format'
import Stamp from '../components/Stamp'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import { useToast } from '../context/ToastContext'

export default function Dashboard() {
  const toast = useToast()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    portfolioApi
      .get()
      .then((d) => !cancelled && setData(d))
      .catch((err) => !cancelled && toast.error(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filteredUnits = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    if (!q) return data.units
    return data.units.filter((unit) => {
      const haystack = [unit.unitNumber, unit.address, unit.tenant?.name]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [data, query])

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1>Rent Roll</h1>
          <p className="page__subtitle">Every unit across your portfolio, at a glance.</p>
        </div>
      </div>

      {loading && <Spinner label="Loading the rent roll…" />}

      {!loading && data && (
        <>
          <div className="stat-row">
            <div className="stat-card">
              <p className="stat-card__value mono">{data.summary.totalUnits}</p>
              <p className="stat-card__label">Total units</p>
            </div>
            <div className="stat-card stat-card--teal">
              <p className="stat-card__value mono">{data.summary.occupiedUnits}</p>
              <p className="stat-card__label">Occupied</p>
            </div>
            <div className="stat-card stat-card--red">
              <p className="stat-card__value mono">{data.summary.vacantUnits}</p>
              <p className="stat-card__label">Vacant</p>
            </div>
          </div>

          {data.units.length === 0 ? (
            <EmptyState
              title="Your rent roll is empty"
              message="Add a property and its first unit to see it here."
              actionLabel="Go to properties"
              onAction={() => navigate('/properties')}
            />
          ) : (
            <div className="ledger-table-wrap">
              <div className="ledger-table-toolbar">
                <input
                  type="search"
                  placeholder="Search by unit, address or tenant…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Unit</th>
                    <th>Address</th>
                    <th>Tenant</th>
                    <th className="align-right">Rent</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUnits.map((unit) => (
                    <tr key={unit.id}>
                      <td>{unit.unitNumber}</td>
                      <td>{unit.address}</td>
                      <td>
                        {unit.tenant ? (
                          unit.tenant.name
                        ) : (
                          <span className="text-dim">—</span>
                        )}
                      </td>
                      <td className="align-right mono">
                        {unit.rent ? formatCurrency(unit.rent.amount, unit.rent.currency) : '—'}
                      </td>
                      <td>
                        <Stamp occupied={unit.isOccupied} />
                      </td>
                    </tr>
                  ))}
                  {filteredUnits.length === 0 && (
                    <tr>
                      <td colSpan={5} className="ledger-table__no-results">
                        No units match “{query}”.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <p className="page__footnote">
            Need to assign a tenant to a unit? That's tracked via leases, which aren't exposed by
            this API yet — manage <Link to="/properties">properties</Link> and{' '}
            <Link to="/tenants">tenants</Link> here in the meantime.
          </p>
        </>
      )}
    </div>
  )
}
