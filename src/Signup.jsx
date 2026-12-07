import { Link } from 'react-router-dom'
import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import './Signup.css'
import { supabase } from './supabase.js'

export default function Signup() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [statmess, setStatmess] = useState('')
  const [isError, setIsError] = useState(false)


const handleSave = async (e) => {
  e.preventDefault()
  setStatmess('')
  setIsError(false)

  const { error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        username: username.trim(),
        display_name: username.trim()
      },
      emailRedirectTo: `${window.location.origin}/Login`
    }
  })

  if (error) {
    console.error('Signup error:', error)
    setIsError(true)
    setStatmess(`Sign up failed: ${error.message}`)
  } else {
    setIsError(false)
    setStatmess(
      'Check your email for a confirmation link before logging in.'
    )

    setUsername('')
    setEmail('')
    setPassword('')
  }
}

  return (
    <div className="SignupPage">
      <header className="SignupHeader">
        <h1>Securescape</h1>
      </header>

      <main className="SignupContent">
        <h2 className="SignupTitle">
          <span>Sign up to Securescape</span>
        </h2>
        <p className="SignupSubtitle">Enter your information here.</p>

        <section className="SignupCard">
          <Form onSubmit={handleSave}>
            {statmess && (
              <p
                className={isError ? 'SignupError' : 'SignupSuccess'}
                role="alert"
              >
                {statmess}
              </p>
            )}

            <Form.Group className="email_box" controlId="signup-email">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="username_box" controlId="signup-username">
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="password_box" controlId="signup-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Form.Group>

            <Button type="submit" className="SubmitSignupButton">
              Create account
            </Button>

            <Link to="/Login" className="LoginLink">
              Log in
            </Link>
          </Form>
        </section>
      </main>
    </div>
  )
}