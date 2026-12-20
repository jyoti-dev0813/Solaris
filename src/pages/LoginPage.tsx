import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LandingNav } from '../components/layout/LandingNav'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { useSolarisStore } from '../store/useSolarisStore'

export function LoginPage() {
  const login = useSolarisStore((state) => state.login)
  const navigate = useNavigate()
  const [email, setEmail] = useState('analyst@solaris.demo')
  const [password, setPassword] = useState('solaris')
  const [error, setError] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!login(email, password)) {
      setError('Enter a valid email and a password of at least 4 characters.')
      return
    }
    navigate('/app')
  }

  return (
    <div className="min-h-screen bg-bg">
      <LandingNav />
      <div className="mx-auto flex max-w-md px-4 py-16">
        <Card className="w-full">
          <h1 className="text-3xl">Operator login</h1>
          <p className="mt-2 text-sm text-muted">Local demo session only. No external authentication service is used.</p>
          <form className="mt-6 flex flex-col gap-4" onSubmit={onSubmit}>
            <Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <Input label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            {error ? <p className="text-sm text-solar">{error}</p> : null}
            <Button type="submit">Enter dashboard</Button>
          </form>
          <Link to="/" className="mt-4 inline-block text-sm text-muted hover:text-text">
            Back to landing
          </Link>
        </Card>
      </div>
    </div>
  )
}
