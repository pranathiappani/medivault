'use client'

import { useState, useEffect } from 'react'
import type { FormEvent, ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

function BrandMark() {
  return <Link href="/" className="flex items-center gap-2.5" aria-label="MediVault home"><span className="flex size-9 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-brand"><ShieldCheck className="size-5" strokeWidth={2.4} /></span><span className="font-display text-lg font-bold tracking-[-0.04em] text-ink">Medi<span className="text-brand">Vault</span></span></Link>
}

function AuthShell({ children, eyebrow, title, copy }: { children: ReactNode; eyebrow: string; title: string; copy: string }) {
  return <main className="min-h-screen bg-background text-ink"><header className="border-b border-line/70 bg-card/90"><div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"><BrandMark /><Link href="/" className="flex items-center gap-2 text-xs font-bold text-muted transition-colors hover:text-brand"><ArrowLeft className="size-3.5" /> Back to home</Link></div></header><div className="mx-auto grid min-h-[calc(100vh-72px)] max-w-7xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-20 lg:px-10 lg:py-16"><aside className="relative hidden min-h-[550px] overflow-hidden rounded-[2rem] bg-ink p-10 text-card lg:flex lg:flex-col lg:justify-between"><div className="absolute -right-24 -top-24 size-80 rounded-full border-[40px] border-brand/15" /><div className="absolute -bottom-36 -left-20 size-72 rounded-full border-[40px] border-brand/10" /><div className="relative"><div className="flex size-12 items-center justify-center rounded-2xl bg-brand text-brand-foreground"><ShieldCheck className="size-6" /></div><p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-brand-light">{eyebrow}</p><h1 className="mt-4 max-w-sm font-display text-5xl font-bold leading-[0.98] tracking-[-0.07em]">{title}</h1><p className="mt-6 max-w-sm text-sm leading-6 text-card/65">{copy}</p></div><div className="relative rounded-2xl border border-card/10 bg-card/5 p-5"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-xl bg-brand/20 text-brand-light"><LockKeyhole className="size-4" /></span><div><p className="text-sm font-bold">Private by design</p><p className="mt-1 text-xs text-card/55">Your care, protected at every step.</p></div></div></div></aside><section className="mx-auto w-full max-w-md lg:max-w-lg">{children}</section></div></main>
}

function Field({ label, type = 'text', placeholder, value, onChange, icon: Icon, required = true }: { label: string; type?: string; placeholder: string; value: string; onChange: (value: string) => void; icon: typeof Mail; required?: boolean }) {
  return <label className="block"><span className="mb-2 block text-sm font-bold text-ink">{label}{required && <span className="text-brand"> *</span>}</span><span className="relative block"><Icon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" /><input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="auth-input pl-11" /></span></label>
}

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, isAuthenticated, isLoading: authLoading } = useAuth() as any
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || isAuthenticated) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email || !password) { setError('Enter your email and password to continue.'); return };
    setError('');
    setIsLoading(true);
    try {
      await login({ email, password });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password.');
      setIsLoading(false);
    }
  }

  return <AuthShell eyebrow="Welcome back" title="Your family’s care, right where you left it." copy="Sign in to continue managing the health details that matter most — securely, simply, together."><div className="mb-8"><p className="eyebrow">Secure family health management</p><h2 className="mt-4 font-display text-4xl font-bold tracking-[-0.06em] text-ink">Log in to Medi<span className="text-brand">Vault.</span></h2><p className="mt-3 text-sm leading-6 text-muted">Don&apos;t have an account? <Link href="/get-started" className="font-bold text-brand hover:underline">Create one free</Link></p></div><form onSubmit={submit} className="space-y-5"><Field label="Email address" placeholder="you@example.com" value={email} onChange={setEmail} icon={Mail} type="email" /><label className="block"><span className="mb-2 block text-sm font-bold text-ink">Password <span className="text-brand">*</span></span><span className="relative block"><LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" /><input required type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="auth-input px-11" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-brand">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></span></label><div className="flex items-center justify-between gap-4"><label className="flex items-center gap-2 text-xs font-semibold text-muted"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="size-4 accent-brand" /> Remember me</label><button type="button" onClick={() => setError('Password reset instructions will be available once authentication is connected.')} className="text-xs font-bold text-brand hover:underline">Forgot password?</button></div>{error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{error}</p>}<button type="submit" disabled={isLoading} className="button-primary button-large w-full">{isLoading ? 'Signing in...' : 'Sign in'} <ArrowRight className="size-4" /></button><div className="flex items-center gap-3 py-1"><span className="h-px flex-1 bg-line" /><span className="text-[11px] font-semibold text-muted">or continue with</span><span className="h-px flex-1 bg-line" /></div><div className="grid grid-cols-2 gap-3"><button type="button" className="button-secondary w-full">Google</button><button type="button" className="button-secondary w-full">Apple</button></div></form></AuthShell>
}

export function GetStartedPage() {
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [family, setFamily] = useState('Just me')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [justRegistered, setJustRegistered] = useState(false)
  const { register, isAuthenticated, isLoading: authLoading } = useAuth() as any
  const router = useRouter()
  const progress = step === 1 ? 33 : step === 2 ? 66 : 100

  useEffect(() => {
    if (!authLoading && isAuthenticated && !justRegistered) {
      router.push('/dashboard');
    }
  }, [authLoading, isAuthenticated, justRegistered, router]);

  if (authLoading || (isAuthenticated && !justRegistered)) return null;

  const continueStep = async () => {
    if (step === 1) {
      if (!name || !email || !password) { setError('Add your name, email, and password to continue.'); return }
      if (password.length < 8) { setError('Password must be at least 8 characters long.'); return }
      setError(''); setStep(2);
    } else if (step === 2) {
      setError('');
      setIsLoading(true);
      try {
        const parts = name.trim().split(' ');
        const firstName = parts[0] || 'User';
        const lastName = parts.slice(1).join(' ') || 'Doe';
        
        await register({ email, password, firstName, lastName });
        setJustRegistered(true);
        setStep(3);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Registration failed. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  }

  return <AuthShell eyebrow="A calmer way to care" title="Build your family’s secure health home." copy="A few thoughtful details are all it takes to get started. You can update everything later, whenever life changes."><div className="mb-8"><div className="mb-6 flex items-center justify-between text-xs font-bold"><span className="text-brand">Step {step} of 3</span><span className="text-muted">{progress}% complete</span></div><div className="h-1.5 overflow-hidden rounded-full bg-mint"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} /></div>{step < 3 && <div className="mt-6"><p className="eyebrow">Create your account</p><h2 className="mt-4 font-display text-4xl font-bold tracking-[-0.06em] text-ink">Let&apos;s make healthcare <span className="text-brand">simpler.</span></h2><p className="mt-3 text-sm leading-6 text-muted">Start with the basics. Your information stays private and protected.</p></div>}</div>{step === 1 && <div className="space-y-5"><Field label="Your name" placeholder="John Doe" value={name} onChange={setName} icon={UserRound} /><Field label="Email address" placeholder="you@example.com" value={email} onChange={setEmail} icon={Mail} type="email" /><label className="block"><span className="mb-2 block text-sm font-bold text-ink">Password <span className="text-brand">*</span></span><span className="relative block"><LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" /><input required type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a password (min 8 chars)" className="auth-input px-11" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-brand">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></span></label></div>}{step === 2 && <div><p className="text-sm font-bold text-ink">Who will you care for?</p><div className="mt-4 grid gap-3">{['Just me', 'Me and my partner', 'My whole family'].map((option) => <button key={option} type="button" onClick={() => setFamily(option)} className={`flex items-center justify-between rounded-2xl border p-4 text-left text-sm font-bold transition-colors ${family === option ? 'border-brand bg-mint text-brand' : 'border-line bg-card text-ink hover:border-brand/35'}`}><span className="flex items-center gap-3"><UsersRound className="size-4" />{option}</span>{family === option && <Check className="size-4" />}</button>)}</div><p className="mt-4 text-xs leading-5 text-muted">You can add or invite family members after your account is created.</p></div>}{step === 3 && <div className="rounded-2xl border border-brand/20 bg-mint p-6"><span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-brand-foreground"><Check className="size-6" /></span><h3 className="mt-5 font-display text-2xl font-bold tracking-[-0.04em] text-ink">Your health home is ready.</h3><p className="mt-2 text-sm leading-6 text-muted">Welcome, {name || 'there'}. We&apos;ve set up your starting point for {family.toLowerCase()}.</p><Link href="/dashboard" className="button-primary mt-6 inline-flex">Go to Dashboard <ArrowRight className="size-4" /></Link></div>}{error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{error}</p>}{step < 3 && <div className="mt-8 flex items-center justify-between gap-4">{step > 1 ? <button type="button" disabled={isLoading} onClick={() => setStep(step - 1)} className="button-secondary"><ArrowLeft className="size-4" /> Back</button> : <span /> }<button type="button" disabled={isLoading} onClick={continueStep} className="button-primary">{isLoading ? 'Processing...' : 'Continue'} <ArrowRight className="size-4" /></button></div>}</AuthShell>
}
