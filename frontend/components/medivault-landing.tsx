'use client'

import { useState } from 'react'
import {
  ArrowRight,
  Bell,
  BrainCircuit,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Cloud,
  FileText,
  FolderLock,
  HeartPulse,
  LockKeyhole,
  Menu,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UsersRound,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

const features = [
  { icon: UsersRound, title: 'Family profiles', text: 'Keep every person, provider, and health record beautifully organized.' },
  { icon: Pill, title: 'Medication tracking', text: 'Stay ahead of every dose with schedules, reminders, and refill alerts.' },
  { icon: FileText, title: 'Digital records', text: 'Store prescriptions and reports securely, ready whenever you need them.' },
  { icon: CalendarDays, title: 'Appointments', text: 'Coordinate visits, follow-ups, and care plans in one shared calendar.' },
  { icon: HeartPulse, title: 'Health insights', text: 'See the bigger picture with clear trends for your family’s wellbeing.' },
  { icon: BrainCircuit, title: 'AI health guide', text: 'Turn your health history into thoughtful, easy-to-understand next steps.' },
]

const faqs = [
  ['Is MediVault secure?', 'Yes. MediVault uses encrypted cloud storage and secure authentication to keep your family’s health information private.'],
  ['Can I manage more than one family member?', 'Absolutely. Add as many family profiles as you need and keep each person’s history neatly separated.'],
  ['Will MediVault remind me about medications?', 'Yes. You can create schedules, receive dose reminders, and keep an eye on upcoming refills.'],
]

function Brand() {
  return (
    <a href="#top" className="flex items-center gap-2.5" aria-label="MediVault home">
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-brand">
        <ShieldCheck className="size-5" strokeWidth={2.4} />
      </span>
      <span className="font-display text-lg font-bold tracking-[-0.04em] text-ink">Medi<span className="text-brand">Vault</span></span>
    </a>
  )
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[590px] lg:ml-auto">
      <div className="absolute -inset-8 -z-10 rounded-[3rem] bg-brand/8 blur-3xl" />
      <div className="rounded-[1.8rem] border border-line bg-card/90 p-2 shadow-panel backdrop-blur sm:p-3">
        <div className="flex min-h-[390px] overflow-hidden rounded-[1.35rem] border border-line bg-surface">
          <aside className="hidden w-[142px] shrink-0 border-r border-line bg-card px-3 py-5 sm:block">
            <div className="mb-7 flex items-center gap-1.5 px-1 text-[10px] font-bold text-ink"><ShieldCheck className="size-4 text-brand" /> MediVault</div>
            <div className="space-y-1 text-[10px] font-semibold text-muted">
              {['Dashboard', 'Family', 'Medicines', 'Appointments', 'Prescriptions', 'Reports', 'Health insights'].map((item, index) => (
                <div key={item} className={`flex items-center gap-2 rounded-lg px-2 py-2 ${index === 0 ? 'bg-mint font-bold text-brand' : ''}`}>
                  <span className="size-1.5 rounded-full bg-current opacity-60" />{item}
                </div>
              ))}
            </div>
          </aside>
          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Overview</p><h3 className="mt-1 font-display text-lg font-bold text-ink">Good morning, John</h3></div>
              <div className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-card text-muted"><Bell className="size-3.5" /></span><span className="size-7 rounded-full bg-gradient-to-br from-amber-200 to-orange-300" /></div>
            </div>
            <div className="mb-5 flex gap-2.5 overflow-hidden">
              {[['John', 'bg-sky-100'], ['Emma', 'bg-rose-100'], ['Sarah', 'bg-violet-100'], ['Michael', 'bg-amber-100']].map(([name, color]) => <div key={name} className="min-w-[48px] text-center"><div className={`mx-auto mb-1.5 flex size-8 items-center justify-center rounded-full ${color} text-[9px] font-bold text-ink`}>{name[0]}</div><span className="text-[9px] font-medium text-muted">{name}</span></div>)}
              <div className="min-w-[48px] text-center"><div className="mx-auto mb-1.5 flex size-8 items-center justify-center rounded-full border border-dashed border-brand/40 text-brand"><span className="text-base">+</span></div><span className="text-[9px] font-medium text-muted">Add</span></div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <MiniStat icon={CalendarDays} label="Appointments" value="2" detail="This week" tone="teal" />
              <MiniStat icon={Pill} label="Medications" value="3" detail="Due today" tone="violet" />
              <MiniStat icon={Bell} label="Health alerts" value="1" detail="Review now" tone="amber" />
              <div className="rounded-xl border border-brand/10 bg-brand p-3 text-brand-foreground"><div className="mb-3 flex items-center gap-1 text-[9px] font-bold"><Sparkles className="size-3" /> AI health insight</div><p className="text-[10px] leading-relaxed text-brand-foreground/80">Your family&apos;s overall health score is looking good.</p><button className="mt-3 rounded-full bg-card/20 px-2.5 py-1 text-[9px] font-bold text-brand-foreground">View insights</button></div>
            </div>
            <div className="mt-4 rounded-xl border border-line bg-card p-3"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold text-ink">Recent prescriptions</span><span className="text-[9px] font-semibold text-brand">View all</span></div><div className="flex items-center justify-between text-[9px] text-muted"><span>Paracetamol 500mg</span><span className="rounded-full bg-mint px-2 py-0.5 font-semibold text-brand">Active</span></div></div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-3 hidden w-44 rounded-2xl border border-line bg-card p-3 shadow-float sm:block"><div className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-lg bg-mint text-brand"><LockKeyhole className="size-3.5" /></span><div><p className="text-[9px] font-bold text-ink">Private by design</p><p className="text-[8px] text-muted">End-to-end protected</p></div></div></div>
    </div>
  )
}

function MiniStat({ icon: Icon, label, value, detail, tone }: { icon: typeof CalendarDays; label: string; value: string; detail: string; tone: string }) {
  return <div className="rounded-xl border border-line bg-card p-3"><div className={`mb-2 flex size-6 items-center justify-center rounded-lg ${tone === 'teal' ? 'bg-mint text-brand' : tone === 'violet' ? 'bg-violet-100 text-violet-600' : 'bg-amber-100 text-amber-600'}`}><Icon className="size-3" /></div><div className="flex items-end gap-1"><strong className="font-display text-xl text-ink">{value}</strong><span className="mb-0.5 text-[9px] text-muted">{detail}</span></div><p className="mt-0.5 text-[9px] font-semibold text-muted">{label}</p></div>
}

export default function MediVaultLanding() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [toast, setToast] = useState('')
  const { isAuthenticated } = useAuth() as any;

  const showToast = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }

  return (
    <main id="top" className="overflow-hidden bg-background text-ink">
      <header className="sticky top-0 z-50 border-b border-line/70 bg-card/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10"><Brand /><nav className="hidden items-center gap-8 md:flex"><a className="nav-link nav-active" href="#features">Features</a><a className="nav-link" href="#how-it-works">How it works</a><a className="nav-link" href="#security">Security</a><a className="nav-link" href="#faq">FAQ</a></nav><div className="hidden items-center gap-3 md:flex">{isAuthenticated ? <a href="/dashboard" className="button-primary">Go to Dashboard <ArrowRight className="size-4" /></a> : <><a href="/login" className="button-ghost">Log in</a><a href="/get-started" className="button-primary">Get started <ArrowRight className="size-4" /></a></>}</div><button aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)} className="flex size-10 items-center justify-center rounded-xl border border-line text-ink md:hidden">{menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}</button></div>
        {menuOpen && <div className="border-t border-line bg-card px-5 py-5 md:hidden"><nav className="flex flex-col gap-4"><a onClick={() => setMenuOpen(false)} href="#features" className="nav-link">Features</a><a onClick={() => setMenuOpen(false)} href="#how-it-works" className="nav-link">How it works</a><a onClick={() => setMenuOpen(false)} href="#security" className="nav-link">Security</a><a onClick={() => setMenuOpen(false)} href="#faq" className="nav-link">FAQ</a>{isAuthenticated ? <a href="/dashboard" onClick={() => setMenuOpen(false)} className="button-primary mt-1 w-full">Go to Dashboard <ArrowRight className="size-4" /></a> : <a href="/get-started" onClick={() => setMenuOpen(false)} className="button-primary mt-1 w-full">Get started <ArrowRight className="size-4" /></a>}</nav></div>}
      </header>

      <section className="hero-grid relative"><div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:px-10 lg:py-28"><div className="relative z-10"><div className="eyebrow"><span className="size-1.5 rounded-full bg-brand" /> A calmer way to care for your family</div><h1 className="mt-6 max-w-xl font-display text-[clamp(2.65rem,6vw,5rem)] font-bold leading-[0.98] tracking-[-0.065em] text-ink">Your family&apos;s health, <span className="text-brand">all in one place.</span></h1><p className="mt-6 max-w-lg text-base leading-7 text-muted sm:text-lg">MediVault brings records, medications, appointments, and trusted insights together in one secure home for the people you love.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><a href="/get-started" className="button-primary button-large">Start organizing <ArrowRight className="size-4" /></a><a href="#features" className="button-secondary button-large">Explore features <ChevronRight className="size-4" /></a></div><div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-muted"><span className="flex items-center gap-2"><Check className="size-4 text-brand" /> Secure cloud storage</span><span className="flex items-center gap-2"><Check className="size-4 text-brand" /> Family-first privacy</span></div></div><ProductPreview /></div></section>

      <section id="features" className="bg-card px-5 py-20 sm:px-8 lg:px-10 lg:py-28"><div className="mx-auto max-w-7xl"><div className="mx-auto max-w-2xl text-center"><div className="eyebrow justify-center"><Sparkles className="size-3.5" /> Everything in one view</div><h2 className="section-title mt-4">Healthcare that feels <span className="text-brand">simple.</span></h2><p className="section-copy mt-4">Less searching. Less stress. More confidence in every decision you make for your family.</p></div><div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(({ icon: Icon, title, text }, index) => <article key={title} className={`feature-card ${index === 0 ? 'feature-card-highlight' : ''}`}><span className="feature-icon"><Icon className="size-5" /></span><h3 className="mt-5 font-display text-lg font-bold tracking-[-0.03em] text-ink">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{text}</p><a href="#how-it-works" className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-brand">Learn more <ArrowRight className="size-3.5" /></a></article>)}</div></div></section>

      <section id="how-it-works" className="bg-surface px-5 py-20 sm:px-8 lg:px-10 lg:py-28"><div className="mx-auto max-w-7xl"><div className="grid items-end gap-8 lg:grid-cols-[0.8fr_1.2fr]"><div><div className="eyebrow"><Stethoscope className="size-3.5" /> Made for real life</div><h2 className="section-title mt-4">A little more clarity, <span className="text-brand">every day.</span></h2></div><p className="max-w-md text-sm leading-6 text-muted lg:justify-self-end">From a late-night fever to a yearly checkup, MediVault helps you find what matters without the scramble.</p></div><div className="mt-12 grid gap-4 md:grid-cols-3"><Step number="01" title="Bring it together" text="Add family profiles, medications, records, and appointments in minutes." icon={FolderLock} /><Step number="02" title="Stay in sync" text="Get gentle reminders and a clear view of what needs attention next." icon={Bell} /><Step number="03" title="Feel more prepared" text="Use shared insights to make confident choices with your care team." icon={HeartPulse} /></div></div></section>

      <section id="security" className="px-5 py-20 sm:px-8 lg:px-10 lg:py-28"><div className="mx-auto grid max-w-7xl gap-10 rounded-[2rem] border border-line bg-card p-6 shadow-panel sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:p-14"><div className="flex min-h-[250px] flex-col justify-between rounded-3xl bg-brand p-7 text-brand-foreground"><div className="flex size-12 items-center justify-center rounded-2xl bg-card/15"><LockKeyhole className="size-6" /></div><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-foreground/65">Private by design</p><h3 className="mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.05em]">Your family&apos;s privacy comes first.</h3></div></div><div className="flex flex-col justify-center"><div className="eyebrow">Built for trust</div><h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.05em] text-ink sm:text-4xl">The details are protected, so you can focus on the people.</h2><div className="mt-7 grid gap-4 sm:grid-cols-2">{['Encrypted cloud storage', 'Secure authentication', 'Private family access', 'Protected health records'].map(item => <div key={item} className="flex items-center gap-2.5 text-sm font-semibold text-ink"><span className="flex size-5 items-center justify-center rounded-full bg-mint text-brand"><Check className="size-3" /></span>{item}</div>)}</div></div></div></section>

      <section id="faq" className="bg-surface px-5 py-20 sm:px-8 lg:px-10 lg:py-24"><div className="mx-auto max-w-3xl"><div className="text-center"><div className="eyebrow justify-center">Questions, answered</div><h2 className="section-title mt-4">Make room for <span className="text-brand">peace of mind.</span></h2></div><div className="mt-10 divide-y divide-line border-y border-line">{faqs.map(([question, answer], index) => <div key={question}><button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} className="flex w-full items-center justify-between gap-5 py-5 text-left font-display text-base font-bold text-ink"><span>{question}</span><ChevronDown className={`size-4 shrink-0 text-brand transition-transform ${openFaq === index ? 'rotate-180' : ''}`} /></button>{openFaq === index && <p className="max-w-2xl pb-5 pr-8 text-sm leading-6 text-muted">{answer}</p>}</div>)}</div></div></section>

      <section className="px-5 py-20 sm:px-8 lg:px-10"><div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center sm:px-12"><div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand text-brand-foreground"><ShieldCheck className="size-6" /></div><h2 className="mx-auto mt-6 max-w-2xl font-display text-4xl font-bold tracking-[-0.06em] text-card sm:text-5xl">A healthier way to stay <span className="text-brand-light">in the know.</span></h2><p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-card/65">Start building your family&apos;s secure health home today.</p><a href="/get-started" className="button-primary button-large mt-8">Get started free <ArrowRight className="size-4" /></a></div></section>

      <footer className="border-t border-line bg-card px-5 py-8 sm:px-8 lg:px-10"><div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><Brand /><p className="text-xs text-muted">© 2026 MediVault. Care, organized.</p><div className="flex gap-5 text-xs font-semibold text-muted"><a href="#security" className="hover:text-brand">Privacy</a><a href="#security" className="hover:text-brand">Security</a><a href="#faq" className="hover:text-brand">Help</a></div></div></footer>
      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-card shadow-float">{toast}</div>}
    </main>
  )
}

function Step({ number, title, text, icon: Icon }: { number: string; title: string; text: string; icon: typeof FolderLock }) {
  return <article className="step-card"><div className="flex items-center justify-between"><span className="font-mono text-xs font-bold text-brand">{number}</span><Icon className="size-5 text-brand" /></div><h3 className="mt-10 font-display text-xl font-bold tracking-[-0.04em] text-ink">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{text}</p></article>
}
