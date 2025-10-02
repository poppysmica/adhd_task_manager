'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { signIn, signUp, resetPassword, formatFirebaseError } from '@/lib/auth'
import { useAuth } from '@/hooks/useAuth'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

const authSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  displayName: z.string().optional(),
})

type AuthFormData = z.infer<typeof authSchema>

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resetEmailSent, setResetEmailSent] = useState(false)
  const { user } = useAuth()
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
  })

  // Redirect if already authenticated
  if (user) {
    router.push('/app')
    return null
  }

  const onSubmit = async (data: AuthFormData) => {
    setLoading(true)
    setError(null)

    try {
      if (mode === 'signin') {
        await signIn(data.email, data.password)
        router.push('/app')
      } else if (mode === 'signup') {
        await signUp(data.email, data.password, data.displayName)
        router.push('/app')
      } else if (mode === 'reset') {
        await resetPassword(data.email)
        setResetEmailSent(true)
      }
    } catch (err: any) {
      setError(formatFirebaseError(err))
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (newMode: 'signin' | 'signup' | 'reset') => {
    setMode(newMode)
    setError(null)
    setResetEmailSent(false)
    reset()
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              ADHD Task Manager
            </h1>
            <p className="text-white/80">
              {mode === 'signin' && 'Welcome back! Sign in to continue.'}
              {mode === 'signup' && 'Create your account to get started.'}
              {mode === 'reset' && 'Reset your password.'}
            </p>
          </div>

          {resetEmailSent ? (
            <div className="text-center">
              <div className="mb-4 p-4 bg-green-100 border border-green-200 rounded-lg">
                <p className="text-green-800">
                  Password reset email sent! Check your inbox.
                </p>
              </div>
              <button
                onClick={() => switchMode('signin')}
                className="text-white/80 hover:text-white underline"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="displayName" className="block text-sm font-medium text-white mb-2">
                    Display Name (optional)
                  </label>
                  <input
                    {...register('displayName')}
                    type="text"
                    id="displayName"
                    className="w-full px-4 py-3 glass rounded-lg text-white placeholder-white/60 border-0 focus:ring-2 focus:ring-white/50"
                    placeholder="Your name"
                  />
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                  Email Address
                </label>
                <input
                  {...register('email')}
                  type="email"
                  id="email"
                  className="w-full px-4 py-3 glass rounded-lg text-white placeholder-white/60 border-0 focus:ring-2 focus:ring-white/50"
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-300">{errors.email.message}</p>
                )}
              </div>

              {mode !== 'reset' && (
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-white mb-2">
                    Password
                  </label>
                  <input
                    {...register('password')}
                    type="password"
                    id="password"
                    className="w-full px-4 py-3 glass rounded-lg text-white placeholder-white/60 border-0 focus:ring-2 focus:ring-white/50"
                    placeholder="••••••••"
                  />
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-300">{errors.password.message}</p>
                  )}
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-100 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-white text-gray-900 rounded-lg font-medium hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900 mr-2"></div>
                    Loading...
                  </div>
                ) : (
                  <>
                    {mode === 'signin' && 'Sign In'}
                    {mode === 'signup' && 'Create Account'}
                    {mode === 'reset' && 'Send Reset Email'}
                  </>
                )}
              </motion.button>
            </form>
          )}

          {!resetEmailSent && (
            <div className="mt-6 text-center space-y-2">
              {mode === 'signin' && (
                <>
                  <button
                    onClick={() => switchMode('signup')}
                    className="text-white/80 hover:text-white underline block w-full"
                  >
                    Don't have an account? Sign up
                  </button>
                  <button
                    onClick={() => switchMode('reset')}
                    className="text-white/80 hover:text-white underline block w-full"
                  >
                    Forgot your password?
                  </button>
                </>
              )}

              {mode === 'signup' && (
                <button
                  onClick={() => switchMode('signin')}
                  className="text-white/80 hover:text-white underline block w-full"
                >
                  Already have an account? Sign in
                </button>
              )}

              {mode === 'reset' && (
                <button
                  onClick={() => switchMode('signin')}
                  className="text-white/80 hover:text-white underline block w-full"
                >
                  Back to sign in
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
