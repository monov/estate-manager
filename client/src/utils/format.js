export function formatCurrency(amount, currency = 'USD') {
  if (amount === null || amount === undefined || amount === '') return '—'
  const value = Number(amount)
  if (Number.isNaN(value)) return '—'
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value)
  } catch {
    // Unknown/invalid currency code — fall back to a plain number + code.
    return `${value.toLocaleString('en-US')} ${currency}`
  }
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function fullName(person) {
  if (!person) return ''
  return [person.first_name, person.last_name].filter(Boolean).join(' ')
}

export function initials(person) {
  if (!person) return '?'
  const first = person.first_name?.[0] || ''
  const last = person.last_name?.[0] || ''
  return (first + last).toUpperCase() || '?'
}

export function propertyAddress(property) {
  if (!property) return ''
  return [property.address_line1, property.address_line2, property.city]
    .filter(Boolean)
    .join(', ')
}
