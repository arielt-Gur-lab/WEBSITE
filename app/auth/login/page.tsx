"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CheckCircle, AlertCircle } from "lucide-react"

const SESSION_DURATION_1H = 60
const SESSION_DURATION_24H = 1440

function setSessionDurationCookie(minutes: number) {
  document.cookie = `admin_session_duration=${minutes}; path=/; max-age=600; SameSite=Lax`
}

function LoginForm() {
  const searchParams = useSearchParams()
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [durationMinutes, setDurationMinutes] = useState(SESSION_DURATION_1H)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (searchParams.get("expired") === "1") {
      setMessage({ type: "error", text: "Your session has expired. Please log in again." })
    }
  }, [searchParams])

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      setMessage({ type: 'error', text: 'Please enter your email' })
      return
    }
    setLoading(true)
    setMessage(null)
    setSessionDurationCookie(durationMinutes)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false },
      })
      if (error) throw error
      setStep('code')
      setMessage({ type: 'success', text: 'Check your email for the login code.' })
    } catch (err: unknown) {
      setMessage({
        type: 'error',
        text: (err as { message?: string })?.message || 'Failed to send code. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = code.replace(/\s/g, '')
    if (!token || token.length < 6 || token.length > 10) {
      setMessage({ type: 'error', text: 'Please enter the full code from your email (6–10 characters).' })
      return
    }
    setLoading(true)
    setMessage(null)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email',
      })
      if (error) throw error
      await fetch('/api/auth/set-session-expiry', { method: 'POST', credentials: 'include' })
      const redirect = searchParams.get('redirect') || '/admin'
      window.location.href = redirect.startsWith('/') ? redirect : '/admin'
    } catch (err: unknown) {
      setMessage({
        type: 'error',
        text: (err as { message?: string })?.message || 'Invalid or expired code. Please try again.',
      })
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Admin Login</CardTitle>
          <CardDescription>
            {step === 'email'
              ? 'Enter your email to receive a one-time login code'
              : `Enter the code sent to ${email}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 'email' ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@shamir.example.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Stay logged in for</Label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="duration"
                      value={SESSION_DURATION_1H}
                      checked={durationMinutes === SESSION_DURATION_1H}
                      onChange={() => setDurationMinutes(SESSION_DURATION_1H)}
                      disabled={loading}
                      className="rounded-full"
                    />
                    <span className="text-sm">1 hour</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="duration"
                      value={SESSION_DURATION_24H}
                      checked={durationMinutes === SESSION_DURATION_24H}
                      onChange={() => setDurationMinutes(SESSION_DURATION_24H)}
                      disabled={loading}
                      className="rounded-full"
                    />
                    <span className="text-sm">24 hours</span>
                  </label>
                </div>
              </div>
              {message && (
                <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
                  {message.type === 'success' ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertDescription>{message.text}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending code...
                  </>
                ) : (
                  'Send code'
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div>
                <Label htmlFor="code">One-time code</Label>
                <Input
                  id="code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  maxLength={10}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  disabled={loading}
                  className="mt-2 text-center text-lg tracking-[0.5em] font-mono"
                />
              </div>
              {message && (
                <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
                  {message.type === 'success' ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertDescription>{message.text}</AlertDescription>
                </Alert>
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  disabled={loading}
                  onClick={() => { setStep('email'); setCode(''); setMessage(null) }}
                >
                  Back
                </Button>
                <Button type="submit" className="flex-1" disabled={loading || code.length < 6}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify'
                  )}
                </Button>
              </div>
            </form>
          )}
          <p className="text-xs text-muted-foreground text-center mt-4">
            Only authorized administrators can access the admin panel.
            <br />
            Your email must be in the allowlist.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
