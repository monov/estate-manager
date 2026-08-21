import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'rentroll:landlordId'
const SettingsContext = createContext(null)

// The API requires a landlord_id on every property but doesn't expose any
// /landlords route to look one up, so we ask for it once here and reuse it
// as the default for every new property. It stays editable per-form too.
export function SettingsProvider({ children }) {
  const [landlordId, setLandlordIdState] = useState(
    () => window.localStorage.getItem(STORAGE_KEY) || ''
  )

  useEffect(() => {
    if (landlordId) {
      window.localStorage.setItem(STORAGE_KEY, landlordId)
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [landlordId])

  return (
    <SettingsContext.Provider value={{ landlordId, setLandlordId: setLandlordIdState }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider')
  return ctx
}
