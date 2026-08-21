import { useEffect, useState } from 'react'
import { propertiesApi } from '../api/properties'
import { unitsApi } from '../api/units'
import { useToast } from '../context/ToastContext'
import { useSettings } from '../context/SettingsContext'
import PropertyCard from '../components/PropertyCard'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import PropertyForm from '../components/PropertyForm'
import UnitForm from '../components/UnitForm'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

export default function Properties() {
  const toast = useToast()
  const { landlordId } = useSettings()

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // { mode: 'create' | 'edit', property? }
  const [propertyModal, setPropertyModal] = useState(null)
  // { property, unit? } for create/edit unit
  const [unitModal, setUnitModal] = useState(null)
  // { type: 'property' | 'unit', property, unit? }
  const [confirmState, setConfirmState] = useState(null)
  // bump per-property counter so an expanded PropertyCard refetches its units
  const [unitVersions, setUnitVersions] = useState({})

  function bumpUnits(propertyId) {
    setUnitVersions((v) => ({ ...v, [propertyId]: (v[propertyId] || 0) + 1 }))
  }

  function loadProperties() {
    setLoading(true)
    return propertiesApi
      .list()
      .then(setProperties)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadProperties()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handlePropertySubmit(payload) {
    setSubmitting(true)
    try {
      if (propertyModal.mode === 'edit') {
        await propertiesApi.update(propertyModal.property.id, payload)
        toast.success('Property updated')
      } else {
        await propertiesApi.create(payload)
        toast.success('Property added')
      }
      setPropertyModal(null)
      await loadProperties()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUnitSubmit(payload) {
    setSubmitting(true)
    try {
      if (unitModal.unit) {
        await unitsApi.update(unitModal.unit.id, payload)
        toast.success('Unit updated')
      } else {
        await propertiesApi.createUnit(unitModal.property.id, payload)
        toast.success('Unit added')
      }
      bumpUnits(unitModal.property.id)
      setUnitModal(null)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleConfirmDelete() {
    setSubmitting(true)
    try {
      if (confirmState.type === 'property') {
        await propertiesApi.remove(confirmState.property.id)
        toast.success('Property deleted')
        await loadProperties()
      } else {
        await unitsApi.remove(confirmState.unit.id)
        toast.success('Unit deleted')
        bumpUnits(confirmState.property.id)
      }
      setConfirmState(null)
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
          <h1>Properties</h1>
          <p className="page__subtitle">Every building on the books, and the units inside them.</p>
        </div>
        <button
          type="button"
          className="btn btn--brass"
          onClick={() => setPropertyModal({ mode: 'create' })}
        >
          + New property
        </button>
      </div>

      {loading && <Spinner label="Loading properties…" />}

      {!loading && properties.length === 0 && (
        <EmptyState
          title="No properties on file"
          message="Add your first property to start tracking its units."
          actionLabel="Add property"
          onAction={() => setPropertyModal({ mode: 'create' })}
        />
      )}

      {!loading && properties.length > 0 && (
        <div className="ledger-entries">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              version={unitVersions[property.id] || 0}
              onEdit={(p) => setPropertyModal({ mode: 'edit', property: p })}
              onDelete={(p) => setConfirmState({ type: 'property', property: p })}
              onAddUnit={(p) => setUnitModal({ property: p })}
              onEditUnit={(p, unit) => setUnitModal({ property: p, unit })}
              onDeleteUnit={(p, unit) => setConfirmState({ type: 'unit', property: p, unit })}
            />
          ))}
        </div>
      )}

      {propertyModal && (
        <Modal
          title={propertyModal.mode === 'edit' ? 'Edit property' : 'New property'}
          onClose={() => setPropertyModal(null)}
          width={640}
        >
          <PropertyForm
            initial={propertyModal.property}
            defaultLandlordId={landlordId}
            submitting={submitting}
            onSubmit={handlePropertySubmit}
            onCancel={() => setPropertyModal(null)}
          />
        </Modal>
      )}

      {unitModal && (
        <Modal
          title={unitModal.unit ? 'Edit unit' : `New unit — ${unitModal.property.name || unitModal.property.address_line1}`}
          onClose={() => setUnitModal(null)}
        >
          <UnitForm
            initial={unitModal.unit}
            submitting={submitting}
            onSubmit={handleUnitSubmit}
            onCancel={() => setUnitModal(null)}
          />
        </Modal>
      )}

      {confirmState && (
        <ConfirmDialog
          title={confirmState.type === 'property' ? 'Delete property?' : 'Delete unit?'}
          message={
            confirmState.type === 'property'
              ? `This removes “${confirmState.property.name || confirmState.property.address_line1}” along with every unit and lease on it. This can't be undone.`
              : `This removes unit “${confirmState.unit.unit_number}” and its lease history. This can't be undone.`
          }
          busy={submitting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmState(null)}
        />
      )}
    </div>
  )
}
