import { NavLink } from 'react-router-dom'
import './NavBar.css'

export default function NavBar() {
  return (
    <nav className="navbar">
      <span className="navbar-brand">WNBA</span>
      <div className="navbar-links">
        <NavLink to="/" end>today</NavLink>
        <NavLink to="/standings">standings</NavLink>
        <NavLink to="/analytics">analytics</NavLink>
        <NavLink to="/predict">predict</NavLink>
      </div>
    </nav>
  )
}
