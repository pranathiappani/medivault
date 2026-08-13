"use client"

import { useState, useEffect } from "react"
import type { ReactNode } from "react"
import { Activity, Bell, CalendarDays, ChevronDown, FileText, HeartPulse, Home, LayoutDashboard, Menu, Pill, Plus, Search, Settings, ShieldCheck, Sparkles, Users, X } from "lucide-react"
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'

const nav = [
  [Home, 'Overview'],
  [Users, 'Family'],
  [Pill, 'Medications'],
  [CalendarDays, 'Appointments'],
  [FileText, 'Prescriptions'],
  [Activity, 'Health insights'],
  [Sparkles, 'AI assistant']
]

export function PageHeader({ eyebrow, title, copy, action }: { eyebrow: string; title: string; copy: string; action?: ReactNode }) {
  return <div className="flex flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{eyebrow}</p><h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-ink text-balance">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{copy}</p></div>{action}</div>
}

export function Metric({ icon: Icon, label, value, note, tone = "brand" }: { icon: any; label: string; value: string; note: string; tone?: "brand" | "blue" | "coral" }) {
  return <div className="rounded-2xl border border-line bg-card p-5 shadow-panel"><div className={`grid size-10 place-items-center rounded-xl ${tone === "coral" ? "bg-accent-coral/15 text-accent-coral" : tone === "blue" ? "bg-accent-blue/15 text-accent-blue" : "bg-brand/10 text-brand"}`}><Icon className="size-5" /></div><p className="mt-5 text-xs font-semibold text-muted">{label}</p><p className="mt-1 font-serif text-3xl font-bold">{value}</p><p className="mt-2 text-xs text-muted">{note}</p></div>
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4 backdrop-blur-sm"><div className="w-full max-w-lg rounded-3xl border border-line bg-card p-6 shadow-float sm:p-8" role="dialog" aria-modal="true" aria-label={title}><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">MediVault</p><h2 className="mt-2 font-serif text-2xl font-bold">{title}</h2></div><button onClick={onClose} aria-label="Close dialog" className="rounded-xl p-2 text-muted hover:bg-surface"><X className="size-5" /></button></div>{children}</div></div>
}

function formatMember(member: any) {
  const name = `${member.firstName} ${member.lastName}`;
  const initials = `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`.toUpperCase();
  const tones = ["bg-brand/15 text-brand", "bg-accent-lilac text-accent-purple", "bg-accent-blue text-blue-700", "bg-accent-yellow text-amber-700"];
  const tone = tones[member.id % tones.length] || tones[0];
  
  let relation = member.relationshipToOwner;
  if (relation === "SELF") relation = "You";
  else if (relation) relation = relation.charAt(0) + relation.slice(1).toLowerCase();
  
  let age = "Unknown age";
  if (member.dateOfBirth) {
    const dob = new Date(member.dateOfBirth);
    const diff = new Date().getTime() - dob.getTime();
    age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)) + " years";
  }

  let blood = member.bloodGroup ? member.bloodGroup.replace("_POS", "+").replace("_NEG", "-") : "Unknown blood";

  return {
    id: member.id,
    name,
    relation,
    initials,
    tone,
    age,
    blood,
    records: 0, appointments: 0, medications: 0, status: "Healthy"
  };
}

function Sidebar({ open, onClose, active }: { open: boolean; onClose: () => void; active: string }) {
  return <>
    {open && <button aria-label="Close menu" onClick={onClose} className="fixed inset-0 z-30 bg-ink/20 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-card px-4 py-5 transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center gap-2 px-3"><span className="grid size-9 place-items-center rounded-xl bg-brand text-white"><ShieldCheck className="size-5" /></span><span className="font-serif text-xl font-bold text-brand">MediVault</span><button onClick={onClose} aria-label="Close menu" className="ml-auto lg:hidden"><X className="size-5" /></button></div>
      <p className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Workspace</p>
      <nav className="mt-3 grid gap-1">{nav.map(([Icon, label], index) => <a key={label as string} href={index === 0 ? "/dashboard" : index === 1 ? "/dashboard/family" : index === 2 ? "/dashboard/medications" : index === 3 ? "/dashboard/appointments" : index === 4 ? "/dashboard/records" : index === 5 ? "/dashboard/insights" : "#"} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${label === active ? "bg-brand/10 text-brand" : "text-muted hover:bg-surface hover:text-ink"}`}><Icon className="size-4" />{label as string}{label === "AI assistant" && <span className="ml-auto rounded-full bg-accent-yellow px-2 py-0.5 text-[10px] text-amber-800">New</span>}</a>)}</nav>
      <div className="mt-auto grid gap-1"><a href="/dashboard/settings" className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${active === "Settings" ? "bg-brand/10 text-brand" : "text-muted hover:bg-surface hover:text-ink"}`}><Settings className="size-4" />Settings</a></div>
      <div className="mt-4 rounded-2xl bg-surface p-4"><div className="flex items-center gap-2 text-sm font-bold text-ink"><ShieldCheck className="size-4 text-brand" />Your data is protected</div><p className="mt-2 text-xs leading-5 text-muted">Encrypted cloud storage keeps your family records private.</p><a href="/" className="mt-3 inline-block text-xs font-bold text-brand">Learn more</a></div>
    </aside>
  </>
}

export function DashboardShell({ children, active = "Overview", userName = "User", userInitials = "U" }: { children: React.ReactNode; active?: string; userName?: string; userInitials?: string }) {
  const [open, setOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { isAuthenticated, isLoading, logout } = useAuth() as any;
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) return null;

  return <div className="min-h-screen bg-surface text-ink"><div className="flex min-h-screen"><Sidebar open={open} onClose={() => setOpen(false)} active={active} /><div className="min-w-0 flex-1"><header className="flex h-20 items-center justify-between border-b border-line bg-card px-5 lg:px-10"><button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-2 hover:bg-surface lg:hidden"><Menu className="size-5" /></button><div className="hidden items-center gap-2 text-sm text-muted sm:flex"><span>Workspace</span><span>/</span><strong className="text-ink">{active}</strong></div><div className="ml-auto flex items-center gap-3"><button aria-label="Search" className="hidden rounded-xl p-2.5 text-muted hover:bg-surface sm:block"><Search className="size-5" /></button><button aria-label="Notifications" className="relative rounded-xl p-2.5 text-muted hover:bg-surface"><Bell className="size-5" /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-brand" /></button><div className="relative"><button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 border-l border-line pl-3 hover:opacity-80 transition"><span className="grid size-9 place-items-center rounded-full bg-brand/15 text-xs font-bold text-brand">{userInitials}</span><span className="hidden text-sm font-bold sm:block">{userName}</span><ChevronDown className="hidden size-4 text-muted sm:block" /></button>{userMenuOpen && <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-line bg-card py-2 shadow-panel z-50"><button onClick={logout} className="w-full px-4 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-surface">Log out</button></div>}</div></div></header><main className="mx-auto max-w-[1440px] p-5 lg:p-10">{children}</main></div></div></div>
}

export function DashboardPage() {
  const [members, setMembers] = useState<any[]>([]);
  const [aptCount, setAptCount] = useState(0);
  const [medsCount, setMedsCount] = useState(0);
  
  useEffect(() => {
    Promise.all([
      api.get('/family'),
      api.get('/appointments'),
      api.get('/medications/schedule')
    ]).then(([familyRes, aptRes, medsRes]) => {
      setMembers(familyRes.data.map(formatMember));
      setAptCount(aptRes.data.filter((a: any) => a.status === 'SCHEDULED').length);
      setMedsCount(medsRes.data.filter((m: any) => m.status === 'PENDING').length);
    }).catch(console.error);
  }, []);

  const owner = members.find(m => m.relation === 'You');

  return <DashboardShell userName={owner?.name} userInitials={owner?.initials}><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-brand">Dashboard</p><h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-ink">Welcome back{owner ? `, ${owner.name.split(' ')[0]}` : ''}.</h1><p className="mt-2 text-muted">Here&apos;s your family health overview for today.</p></div><a href="/dashboard/family" className="button-primary"><Users className="size-4" />View family</a></div><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[[CalendarDays, "Upcoming appointments", aptCount.toString(), "This week"], [Pill, "Medications due", medsCount.toString(), "Today"], [HeartPulse, "Health alerts", "0", "Review needed"], [FileText, "Recent records", "0", "This month"]].map(([Icon, label, value, detail]) => <div key={label as string} className="feature-card bg-card"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand"><Icon className="size-5" /></span><span className="text-xs font-semibold text-muted">{detail as string}</span></div><p className="mt-5 text-sm font-semibold text-muted">{label as string}</p><p className="mt-1 font-serif text-3xl font-bold">{value as string}</p></div>)}</div><div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_0.8fr]"><section className="feature-card bg-card"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold text-muted">Family health snapshot</p><h2 className="mt-1 font-serif text-2xl font-bold">Everyone is doing well</h2></div><span className="rounded-full bg-accent-green px-3 py-1 text-xs font-bold text-green-700">Good standing</span></div><div className="mt-8 flex items-end gap-3"><div className="h-32 flex-1 rounded-t-xl bg-brand/10"><div className="mt-12 h-20 rounded-t-xl bg-brand/40" /></div><div className="h-44 flex-1 rounded-t-xl bg-brand/10"><div className="mt-20 h-24 rounded-t-xl bg-brand/60" /></div><div className="h-28 flex-1 rounded-t-xl bg-brand/10"><div className="mt-8 h-20 rounded-t-xl bg-brand/30" /></div><div className="h-52 flex-1 rounded-t-xl bg-brand/10"><div className="mt-24 h-28 rounded-t-xl bg-brand" /></div><div className="h-36 flex-1 rounded-t-xl bg-brand/10"><div className="mt-16 h-20 rounded-t-xl bg-brand/50" /></div></div><div className="mt-3 flex justify-between text-xs text-muted"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span></div></section><section className="feature-card bg-card"><div className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-xl bg-accent-yellow text-amber-700"><Sparkles className="size-4" /></span><div><p className="text-sm font-semibold text-muted">AI health insight</p><h2 className="mt-1 font-serif text-xl font-bold">A healthy week</h2></div></div><p className="mt-6 text-sm leading-6 text-muted">Your family&apos;s activity and care routines are looking consistent. Keep up regular check-ins and medication schedules.</p><a href="/dashboard/family" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand">View insights <span>→</span></a></section></div><section className="mt-6 feature-card bg-card"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold text-muted">Family members</p><h2 className="mt-1 font-serif text-2xl font-bold">Your care circle</h2></div><a href="/dashboard/family" className="button-secondary"><Users className="size-4" />Manage family</a></div><div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">{members.map((member) => <div key={member.id} className="flex items-center gap-3 rounded-2xl border border-line p-4"><span className={`grid size-11 place-items-center rounded-full text-sm font-bold ${member.tone}`}>{member.initials}</span><div><p className="text-sm font-bold">{member.name}</p><p className="mt-1 text-xs text-muted">{member.relation}</p></div><span className="ml-auto size-2 rounded-full bg-green-500" /></div>)}</div></section></DashboardShell>
}

export function FamilyRosterPage() {
  const [members, setMembers] = useState<any[]>([]);
  const [query, setQuery] = useState("")
  const [showAdd, setShowAdd] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  
  // Form State
  const [fullName, setFullName] = useState("")
  const [relationship, setRelationship] = useState("SPOUSE")
  const [dob, setDob] = useState("")
  const [gender, setGender] = useState("PREFER_NOT_TO_SAY")
  const [blood, setBlood] = useState("")

  const loadFamily = () => {
    api.get('/family').then((res) => {
      setMembers(res.data.map(formatMember));
    }).catch(console.error);
  };

  useEffect(() => {
    loadFamily();
  }, []);

  const handleAdd = async () => {
    if (!fullName) return;
    const parts = fullName.trim().split(' ');
    const firstName = parts[0] || 'Unknown';
    const lastName = parts.slice(1).join(' ') || 'Unknown';
    
    setIsAdding(true);
    try {
      await api.post('/family', {
        firstName,
        lastName,
        dateOfBirth: dob || new Date().toISOString().split('T')[0],
        gender,
        relationshipToOwner: relationship,
        bloodGroup: blood || null
      });
      setShowAdd(false);
      setFullName("");
      setRelationship("SPOUSE");
      setDob("");
      setGender("PREFER_NOT_TO_SAY");
      setBlood("");
      loadFamily();
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  }

  const filtered = members.filter((member) => member.name.toLowerCase().includes(query.toLowerCase()) || member.relation.toLowerCase().includes(query.toLowerCase()))
  const owner = members.find(m => m.relation === 'You');
  
  return <DashboardShell active="Family" userName={owner?.name} userInitials={owner?.initials}><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-brand">Family management</p><h1 className="mt-2 font-serif text-4xl font-bold tracking-tight">Family roster</h1><p className="mt-2 max-w-xl text-muted">Keep everyone&apos;s health information organized in one secure, shared space.</p></div><button onClick={() => setShowAdd(true)} className="button-primary"><Plus className="size-4" />Add member</button></div><div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="feature-card bg-card"><p className="text-sm font-semibold text-muted">Total members</p><p className="mt-2 font-serif text-3xl font-bold">{members.length}</p><p className="mt-1 text-xs text-brand">All active</p></div><div className="feature-card bg-card"><p className="text-sm font-semibold text-muted">Upcoming appointments</p><p className="mt-2 font-serif text-3xl font-bold">0</p><p className="mt-1 text-xs text-muted">Across your family</p></div><div className="feature-card bg-card"><p className="text-sm font-semibold text-muted">Health records</p><p className="mt-2 font-serif text-3xl font-bold">0</p><p className="mt-1 text-xs text-muted">Securely stored</p></div></div><section className="mt-6 feature-card bg-card"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-serif text-2xl font-bold">All family members</h2><p className="mt-1 text-sm text-muted">Select a profile to view detailed health information.</p></div><label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search members" className="auth-input h-11 w-56 pl-10" /></label></div><div className="mt-6 grid gap-4 lg:grid-cols-2">{filtered.map((member) => <article key={member.id} className="rounded-2xl border border-line p-5 transition hover:border-brand/30 hover:shadow-sm"><div className="flex items-start gap-4"><span className={`grid size-14 place-items-center rounded-2xl text-lg font-bold ${member.tone}`}>{member.initials}</span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-serif text-xl font-bold">{member.name}</h3><span className="rounded-full bg-accent-green px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-green-700">{member.status}</span></div><p className="mt-1 text-sm text-muted">{member.relation} · {member.age} · Blood type {member.blood}</p></div><button aria-label={`Open ${member.name} profile`} className="ml-auto rounded-xl p-2 text-muted hover:bg-surface">···</button></div><div className="mt-5 grid grid-cols-3 divide-x divide-line rounded-xl bg-surface py-3"><div className="px-3 text-center"><p className="text-lg font-bold">{member.records}</p><p className="mt-1 text-[11px] text-muted">Records</p></div><div className="px-3 text-center"><p className="text-lg font-bold">{member.appointments}</p><p className="mt-1 text-[11px] text-muted">Appointments</p></div><div className="px-3 text-center"><p className="text-lg font-bold">{member.medications}</p><p className="mt-1 text-[11px] text-muted">Medications</p></div></div><a href={`/dashboard/family/${member.id}`} className="mt-4 block w-full rounded-xl border border-line py-2.5 text-center text-sm font-bold text-brand hover:bg-brand/5">View profile</a></article>)}</div>{filtered.length === 0 && <p className="py-10 text-center text-sm text-muted">No family members match your search.</p>}</section>{showAdd && <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4"><div role="dialog" aria-modal="true" className="w-full max-w-md rounded-3xl bg-card p-6 shadow-panel"><div className="flex items-start justify-between"><div><p className="text-sm font-semibold text-brand">New profile</p><h2 className="mt-1 font-serif text-2xl font-bold">Add a family member</h2></div><button aria-label="Close dialog" onClick={() => setShowAdd(false)} className="rounded-xl p-2 text-muted hover:bg-surface"><X className="size-5" /></button></div><div className="mt-6 grid gap-4">
    <label className="grid gap-2 text-sm font-bold">Full name<input value={fullName} onChange={e=>setFullName(e.target.value)} className="auth-input" placeholder="e.g. Jamie Doe" /></label>
    <label className="grid gap-2 text-sm font-bold">Relationship<select value={relationship} onChange={e=>setRelationship(e.target.value)} className="auth-input">
      <option value="SPOUSE">Spouse</option><option value="CHILD">Child</option><option value="PARENT">Parent</option><option value="SIBLING">Sibling</option><option value="OTHER">Other</option>
    </select></label>
    <label className="grid gap-2 text-sm font-bold">Date of Birth<input type="date" value={dob} onChange={e=>setDob(e.target.value)} className="auth-input" /></label>
    <label className="grid gap-2 text-sm font-bold">Gender<select value={gender} onChange={e=>setGender(e.target.value)} className="auth-input">
      <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option><option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
    </select></label>
    <label className="grid gap-2 text-sm font-bold">Blood Group<select value={blood} onChange={e=>setBlood(e.target.value)} className="auth-input">
      <option value="">Unknown</option><option value="O_POS">O+</option><option value="O_NEG">O-</option><option value="A_POS">A+</option><option value="A_NEG">A-</option><option value="B_POS">B+</option><option value="B_NEG">B-</option><option value="AB_POS">AB+</option><option value="AB_NEG">AB-</option>
    </select></label>
    <button disabled={isAdding} onClick={handleAdd} className="button-primary mt-2 w-full">{isAdding ? 'Adding...' : 'Create profile'}</button></div></div></div>}</DashboardShell>
}
