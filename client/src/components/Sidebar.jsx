import { NavLink } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { healthApi } from '../api/health'
import LandlordIdControl from './LandlordIdControl'

const LINKS = [
  { to: '/', label: 'Rent Roll', end: true },
  { to: '/properties', label: 'Properties' },
  { to: '/tenants', label: 'Tenants' },
]

export default function Sidebar() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let cancelled = false
    healthApi
      .check()
      .then(() => !cancelled && setStatus('ok'))
      .catch(() => !cancelled && setStatus('down'))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__mark">⌂</span>
        <div>
          <p className="sidebar__title">Rent Roll</p>
          <p className="sidebar__subtitle">Estate ledger</p>
        </div>
      </div>

      <nav className="sidebar__nav">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              'sidebar__link' + (isActive ? ' sidebar__link--active' : '')
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <LandlordIdControl />
        <div className={`api-status api-status--${status}`}>
          <span className="api-status__dot" />
          {status === 'checking' && 'Checking API…'}
          {status === 'ok' && 'API connected'}
          {status === 'down' && 'API unreachable'}
        </div>
      </div>
    </aside>
  )
}
