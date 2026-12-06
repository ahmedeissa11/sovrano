import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page-fade notfound">
      <div className="container notfound__inner">
        <p className="eyebrow">Error 404</p>
        <h1 className="notfound__title">Out of time.</h1>
        <p className="notfound__text">
          The page you are looking for does not exist, or has been retired from the collection.
        </p>
        <Link to="/" className="btn btn--primary">
          Return home
        </Link>
      </div>
    </div>
  )
}
