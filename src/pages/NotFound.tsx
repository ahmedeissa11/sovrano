import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page-fade notfound">
      <div className="container notfound__inner">
        <p className="eyebrow">Error 404</p>
        <h1 className="notfound__title">Lost in shadow.</h1>
        <span className="separator separator--center" aria-hidden="true" />
        <p className="notfound__text">
          The page you seek does not exist — or has been retired from the Maison.
        </p>
        <Link to="/" className="btn btn--primary">
          Return Home
        </Link>
      </div>
    </div>
  )
}
