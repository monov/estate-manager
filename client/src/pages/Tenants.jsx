import { useEffect, useState } from 'react'
import { tenantsApi } from '../api/tenants'
import { useToast } from '../context/ToastContext'
import TenantCard from '../components/TenantCard'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import TenantForm from '../components/TenantForm'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import { fullName } from '../utils/format'

export default function Tenants() {
  const toast = useToast()
  const [tenants, setTenants] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [formModal, setFormModal] = useState(null) // { mode: 'create' | 'edit', tenant? }
  const [confirmTenant, setConfirmTenant] = useState(null)

  function loadTenants() {
    setLoading(true)
    return tenantsApi
      .list()
      .then(setTenants)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadTenants()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleSubmit(payload) {
    setSubmitting(true)
    try {
      if (formModal.mode === 'edit') {
        await tenantsApi.update(formModal.tenant.id, payload)
        toast.success('Tenant updated')
      } else {
        await tenantsApi.create(payload)
        toast.success('Tenant added')
      }
      setFormModal(null)
      await loadTenants()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    setSubmitting(true)
    try {
      await tenantsApi.remove(confirmTenant.id)
      toast.success('Tenant deleted')
      setConfirmTenant(null)
      await loadTenants()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1>Tenants</h1>
          <p className="page__subtitle">Everyone on record, current and past.</p>
        </div>
        <button
          type="button"
          className="btn btn--brass"
          onClick={() => setFormModal({ mode: 'create' })}
        >
          + New tenant
        </button>
      </div>

      {loading && <Spinner label="Loading tenants…" />}

      {!loading && tenants.length === 0 && (
        <EmptyState
          title="No tenants on file"
          message="Add a tenant's details so they can be attached to a unit later."
          actionLabel="Add tenant"
          onAction={() => setFormModal({ mode: 'create' })}
        />
      )}

      {!loading && tenants.length > 0 && (
        <div className="tenant-grid">
          {tenants.map((tenant) => (
            <TenantCard
              key={tenant.id}
              tenant={tenant}
              onEdit={(t) => setFormModal({ mode: 'edit', tenant: t })}
              onDelete={(t) => setConfirmTenant(t)}
            />
          ))}
        </div>
      )}

      {formModal && (
        <Modal
          title={formModal.mode === 'edit' ? 'Edit tenant' : 'New tenant'}
          onClose={() => setFormModal(null)}
        >
          <TenantForm
            initial={formModal.tenant}
            submitting={submitting}
            onSubmit={handleSubmit}
            onCancel={() => setFormModal(null)}
          />
        </Modal>
      )}

      {confirmTenant && (
        <ConfirmDialog
          title="Delete tenant?"
          message={`This removes ${fullName(confirmTenant)} from your records. If they have lease history, the server will refuse this instead of deleting it silently.`}
          busy={submitting}
          onConfirm={handleDelete}
          onCancel={() => setConfirmTenant(null)}
        />
      )}
    </div>
  )
}
