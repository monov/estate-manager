import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page page--centered">
      <p className="stamp stamp--vacant">404</p>
      <h1>Page not found</h1>
      <p className="page__subtitle">There's no entry at this address.</p>
      <Link to="/" className="btn btn--brass">
        Back to the rent roll
      </Link>
    </div>
  )
}
