'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Bus, Shield, Radio, User, Wrench } from 'lucide-react'

// Demo accounts - these need to be created in Supabase first
const demoAccounts = [
  { role: 'Admin', email: 'admin@fleet.demo', password: 'demo1234', icon: Shield, color: 'bg-red-500 hover:bg-red-600' },
  { role: 'Dispatcher', email: 'dispatcher@fleet.demo', password: 'demo1234', icon: Radio, color: 'bg-blue-500 hover:bg-blue-600' },
  { role: 'Driver', email: 'driver@fleet.demo', password: 'demo1234', icon: User, color: 'bg-green-500 hover:bg-green-600' },
  { role: 'Mechanic', email: 'mechanic@fleet.demo', password: 'demo1234', icon: Wrench, color: 'bg-orange-500 hover:bg-orange-600' },
]

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingDemo, setLoadingDemo] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  const handleDemoLogin = async (demoEmail: string, demoPassword: string, role: string) => {
    setLoadingDemo(role)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword,
    })

    if (error) {
      setError(`Demo ${role} account not set up yet. Use your own credentials or set up demo accounts.`)
      setLoadingDemo(null)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <>
      <div>
        <div className="flex justify-center">
          <div className="flex items-center gap-2 text-primary-600">
            <Bus className="h-12 w-12" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
          Fleet Management
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Sign in to your account
        </p>
      </div>

      {/* Demo Login Buttons */}
      <div className="mt-8">
        <p className="text-center text-xs text-gray-500 mb-3">Quick Demo Login</p>
        <div className="grid grid-cols-2 gap-2">
          {demoAccounts.map((account) => (
            <button
              key={account.role}
              onClick={() => handleDemoLogin(account.email, account.password, account.role)}
              disabled={loadingDemo !== null}
              className={`flex items-center justify-center gap-2 rounded-lg ${account.color} px-3 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50`}
            >
              <account.icon className="h-4 w-4" />
              {loadingDemo === account.role ? 'Loading...' : account.role}
            </button>
          ))}
        </div>
      </div>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-gray-50 px-2 text-gray-500">Or continue with email</span>
        </div>
      </div>

      <form className="space-y-6" onSubmit={handleLogin}>
        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="email" className="label">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="input mt-1"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="input mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </div>

        <p className="text-center text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-primary-600 hover:text-primary-500 font-medium">
            Register
          </Link>
        </p>
      </form>
    </>
  )
}
