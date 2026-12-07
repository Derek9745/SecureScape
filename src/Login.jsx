import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import './Login.css'
import { supabase } from './supabase'

export default function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [statmess, setStatmess] = useState('')

 
const handleLogin = async (e) => {
  e.preventDefault()
  setStatmess('')

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  })

  if (error) {
    console.error('Login error:', error)

    if (error.message === 'Email not confirmed') {
      setStatmess('Please verify your email before logging in.')
    } else {
      setStatmess('Invalid email or password.')
    }
    return
  }

  if (!data.session || !data.user) {
    setStatmess('Unable to start your session. Please try again.')
    return
  }

  const user = {
    id: data.user.id,
    email: data.user.email,
    username:
      data.user.user_metadata?.username ||
      data.user.email?.split('@')[0]
  }

  navigate('/App', { state: { user } })
}
  return (
    <div className="LoginPage">
      <header className="LoginHeader">
        <h1>Securescape</h1>
      </header>

      <main className="LoginContent">
        <h2 className="LoginTitle">
          <span>Log in to Securescape</span>
        </h2>
       <p className="LoginSubtitle">Enter your email and password.</p>

        <section className="LoginCard">
          <Form onSubmit={handleLogin}>
            {statmess && (
              <p className="LoginError" role="alert">
                {statmess}
              </p>
            )}

            <Form.Group className="username_box" controlId="login-email">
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
            <Form.Group className="password_box" controlId="login-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Form.Group>

            <Button type="submit" className="SubmitLoginButton">
              Log in
            </Button>

            <Link to="/Signup" className="SignupLink">
              Sign up
            </Link>
          </Form>
        </section>
      </main>
    </div>
  )
}