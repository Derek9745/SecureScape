import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'
import { useGame } from './GameContext'
import './UserProfile.css'


export default function UserProfile() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const {gameState} = useGame()

  useEffect(() => {
    let active = true

    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser()

      if (!active) return

      if (error) {
        console.error('Profile authentication error:', error)
      }

      setUser(error ? null : data.user)
      setLoading(false)
    }

    loadUser()

    return () => {
      active = false
    }
  }, [])

  const username =
    user?.user_metadata?.username ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'Player'

  const email = user?.email ?? ''
  const initials = username.slice(0, 2).toUpperCase()

  const score = gameState.player?.totalScore ?? 0
  const completedChallenges = gameState.progress?.completedChallenges ?? []

  const challengesCompleted = completedChallenges.length

  if (loading) {
    return <p>Loading your profile...</p>
  }

  if (!user) {
    return (
      <div className="profilePage">
        <main className="profileContent">
          <p>Please log in to view your profile.</p>
          <Link to="/Login">Log in</Link>
        </main>
      </div>
    )
  }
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
            <h3>{score}</h3>
            <p>Achievement points</p>
          </div>

          <div className="statCard">
            <h3>{challengesCompleted}</h3>
            <p>Challenges completed</p>
          </div>
        </section>
      </main>
    </div>
  )
}