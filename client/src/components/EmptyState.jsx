export default function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <p className="empty-state__title">{title}</p>
      {message && <p className="empty-state__message">{message}</p>}
      {actionLabel && onAction && (
        <button type="button" className="btn btn--brass" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
