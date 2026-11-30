import { Link, useLocation } from 'react-router-dom'
import './UserProfile.css'

export default function UserProfile() {
  const location = useLocation()

  // The logged-in user is passed in from the login page
  const user = location.state?.user
  const username = user?.username ?? 'Player'
  const email = user?.email ?? ''
  const initials = username.slice(0, 2).toUpperCase()

  return (
    <div className="profilePage">
      <header className="profileHeader">
        <h1>Securescape</h1>

        <Link to="/App" className="profileLink">
          Back to main
        </Link>
      </header>

      <main className="profileContent">
        <h2>Your User Profile</h2>
        <p className="profileSubtitle">Player information</p>

        <section className="profileCard">
          <div className="avatar">{initials}</div>
          <h3>{username}</h3>
          {email && <p>{email}</p>}
        </section>

        <section className="statsGrid">
          <div className="statCard">
            <h3>0</h3>
            <p>Level</p>
          </div>

          <div className="statCard">
            <h3>0</h3>
            <p>Achievement points</p>
          </div>

          <div className="statCard">
            <h3>0</h3>
            <p>Challenges completed</p>
          </div>
        </section>
      </main>
    </div>
  )
}