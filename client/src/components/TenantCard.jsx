import { fullName, initials } from '../utils/format'

export default function TenantCard({ tenant, onEdit, onDelete }) {
  return (
    <div className="tenant-card">
      <div className="tenant-card__tab">{initials(tenant)}</div>
      <div className="tenant-card__body">
        <p className="tenant-card__name">{fullName(tenant)}</p>
        <dl className="tenant-card__details">
          {tenant.phone && (
            <div>
              <dt>Phone</dt>
              <dd>{tenant.phone}</dd>
            </div>
          )}
          {tenant.email && (
            <div>
              <dt>Email</dt>
              <dd>{tenant.email}</dd>
            </div>
          )}
          {tenant.national_id && (
            <div>
              <dt>National ID</dt>
              <dd>{tenant.national_id}</dd>
            </div>
          )}
          {(tenant.emergency_contact_name || tenant.emergency_contact_phone) && (
            <div>
              <dt>Emergency contact</dt>
              <dd>
                {[tenant.emergency_contact_name, tenant.emergency_contact_phone]
                  .filter(Boolean)
                  .join(' · ')}
              </dd>
            </div>
          )}
        </dl>
        {tenant.notes && <p className="tenant-card__notes">{tenant.notes}</p>}
        <div className="tenant-card__actions">
          <button type="button" className="link-btn" onClick={() => onEdit(tenant)}>
            Edit
          </button>
          <button type="button" className="link-btn link-btn--danger" onClick={() => onDelete(tenant)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
