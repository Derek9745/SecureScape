import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import './Login.css'
import { supabase } from './supabase'

export default function Login() {
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [statmess, setStatmess] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setStatmess('')

    const { data, error } = await supabase
      .from('profile')
      .select('*')
      .eq('username', username)
      .eq('password', password)
      .maybeSingle()

    if (error) {
      console.error('Login error:', error)
      setStatmess('Something went wrong. Please try again.')
    } else if (!data) {
      setStatmess('Incorrect username or password.')
    } else {
      navigate('/App', { state: { user: data } })
    }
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
        <p className="LoginSubtitle">Enter your username and password.</p>

        <section className="LoginCard">
          <Form onSubmit={handleLogin}>
            {statmess && (
              <p className="LoginError" role="alert">
                {statmess}
              </p>
            )}

            <Form.Group className="username_box" controlId="login-username">
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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