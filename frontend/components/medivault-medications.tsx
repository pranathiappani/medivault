'use client'

import { useMemo, useState, useEffect } from 'react'
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Clock3, Ellipsis, Filter, History, Package, Pill, Plus, Search, Sparkles, X, Loader2 } from 'lucide-react'
import { DashboardShell } from './medivault-dashboard'
import api from '@/lib/api'

type Medication = { id: number; name: string; dose: string; member: string; initials: string; tone: string; frequency: string; time: string; stock: number; threshold: number; status: 'Active' | 'Low stock'; expiryDate?: string }
type Dose = { id: number; time: string; name: string; dose: string; member: string; initials: string; tone: string }



function AddMedicationModal({ onClose, onAdd, members }: { onClose: () => void; onAdd: (medication: Medication) => void; members: any[] }) {
  const [name, setName] = useState('')
  const [dose, setDose] = useState('')
  const [memberId, setMemberId] = useState(members[0]?.id || '')
  const [stock, setStock] = useState('30')
  const [threshold, setThreshold] = useState('10')
  const [type, setType] = useState<'Scheduled' | 'Inventory only'>('Scheduled')
  const [expiryDate, setExpiryDate] = useState('')
  const [frequency, setFrequency] = useState('Once daily')
  const [time, setTime] = useState('8:00 AM')
  const [time2, setTime2] = useState('8:00 PM')
  const [time3, setTime3] = useState('2:00 PM')
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !dose.trim()) return
    
    try {
      let finalTime = type === 'Inventory only' ? 'N/A' : time;
      if (type === 'Scheduled') {
        if (frequency === 'Twice daily') finalTime = `${time} / ${time2}`;
        else if (frequency === 'Thrice daily') finalTime = `${time} / ${time3} / ${time2}`;
      }

      const response = await api.post('/medications', {
        name,
        dose,
        memberId: type === 'Inventory only' ? (members[0]?.id || 0) : Number(memberId),
        currentStock: Number(stock) || 0,
        refillThreshold: Number(threshold) || 0,
        frequency: type === 'Inventory only' ? 'As needed' : frequency,
        time: finalTime,
        expiryDate: type === 'Inventory only' && expiryDate ? expiryDate : null
      });
      onAdd(response.data);
      onClose();
    } catch (err) {
      console.error(err);
    }
  }
  return <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4 backdrop-blur-sm"><div className="w-full max-w-xl rounded-3xl border border-line bg-card p-6 shadow-float sm:p-8" role="dialog" aria-modal="true" aria-labelledby="add-medication-title"><div className="flex items-start justify-between gap-4"><div><span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand"><Pill className="size-5" /></span><h2 id="add-medication-title" className="mt-4 font-serif text-2xl font-bold">Add medication</h2><p className="mt-1 text-sm text-muted">Create a schedule and keep inventory in one place.</p></div><button onClick={onClose} aria-label="Close dialog" className="rounded-xl p-2 text-muted hover:bg-surface"><X className="size-5" /></button></div><form onSubmit={submit} className="mt-7 grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2 flex gap-4"><label className="flex items-center gap-2 text-sm font-bold cursor-pointer"><input type="radio" checked={type === 'Scheduled'} onChange={() => setType('Scheduled')} className="text-brand focus:ring-brand accent-brand" /> Scheduled Medication</label><label className="flex items-center gap-2 text-sm font-bold cursor-pointer"><input type="radio" checked={type === 'Inventory only'} onChange={() => setType('Inventory only')} className="text-brand focus:ring-brand accent-brand" /> Emergency / Inventory Only</label></div><label className="grid gap-2 text-xs font-bold sm:col-span-2">Medication name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Atorvastatin" className="auth-input" /></label><label className="grid gap-2 text-xs font-bold">Dosage<input required value={dose} onChange={(event) => setDose(event.target.value)} placeholder="e.g. 20 mg" className="auth-input" /></label>{type === 'Scheduled' && <label className="grid gap-2 text-xs font-bold">For family member<select value={memberId} onChange={(event) => setMemberId(event.target.value)} className="auth-input">{members.map(m => <option key={m.id} value={m.id}>{m.name || `${m.firstName} ${m.lastName}`}</option>)}</select></label>}<label className="grid gap-2 text-xs font-bold">Current stock<input type="number" min="0" value={stock} onChange={(event) => setStock(event.target.value)} className="auth-input" /></label><label className="grid gap-2 text-xs font-bold">Refill threshold<input type="number" min="0" value={threshold} onChange={(event) => setThreshold(event.target.value)} className="auth-input" /></label>{type === 'Inventory only' && <label className="grid gap-2 text-xs font-bold sm:col-span-2">Expiry Date (Optional)<input type="date" value={expiryDate} onChange={(event) => setExpiryDate(event.target.value)} className="auth-input" /></label>}{type === 'Scheduled' && <label className="grid gap-2 text-xs font-bold">Frequency<select value={frequency} onChange={(event) => setFrequency(event.target.value)} className="auth-input"><option>Once daily</option><option>Twice daily</option><option>Thrice daily</option></select></label>}{type === 'Scheduled' && <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2"><label className="grid gap-2 text-xs font-bold">Reminder time<input value={time} onChange={(event) => setTime(event.target.value)} className="auth-input" /></label>{(frequency === 'Twice daily' || frequency === 'Thrice daily') && <label className="grid gap-2 text-xs font-bold">2nd Reminder time<input value={time2} onChange={(event) => setTime2(event.target.value)} className="auth-input" /></label>}{frequency === 'Thrice daily' && <label className="grid gap-2 text-xs font-bold">3rd Reminder time<input value={time3} onChange={(event) => setTime3(event.target.value)} className="auth-input" /></label>}</div>}<div className="mt-2 flex justify-end gap-3 sm:col-span-2"><button type="button" onClick={onClose} className="button-secondary">Cancel</button><button className="button-primary">Add medication <ArrowRight className="size-4" /></button></div></form></div></div>
}

function MedicationDetails({ medication, onClose }: { medication: Medication; onClose: () => void }) {
  const [adherence, setAdherence] = useState<number[]>(Array(30).fill(0))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAdherence() {
      try {
        const response = await api.get(`/medications/${medication.id}/adherence`)
        setAdherence(response.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAdherence()
  }, [medication.id])

  const takenCount = adherence.filter(v => v === 100).length
  const percent = adherence.length ? Math.round((takenCount / adherence.length) * 100) : 0

  return <div className="fixed inset-0 z-50 flex justify-end bg-ink/20 backdrop-blur-sm"><aside className="h-full w-full max-w-md overflow-y-auto border-l border-line bg-card p-6 shadow-float sm:p-8" role="dialog" aria-modal="true" aria-labelledby="medication-details-title"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-brand">Medication details</p><h2 id="medication-details-title" className="mt-2 font-serif text-3xl font-bold">{medication.name}</h2><p className="mt-1 text-sm text-muted">{medication.dose} · {medication.member}</p></div><button onClick={onClose} aria-label="Close medication details" className="rounded-xl p-2 text-muted hover:bg-surface"><X className="size-5" /></button></div><div className="mt-7 rounded-2xl bg-surface p-5"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold text-muted">Stock remaining</p><p className="mt-1 font-serif text-3xl font-bold">{medication.stock}<span className="ml-1 text-sm font-normal text-muted">doses</span></p></div><Package className="size-6 text-brand" /></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-line"><div className={`h-full rounded-full ${medication.status === 'Low stock' ? 'bg-accent-coral' : 'bg-brand'}`} style={{ width: `${Math.min(100, medication.stock * 3)}%` }} /></div><p className="mt-2 text-xs text-muted">Refill threshold: {medication.threshold} doses</p></div><div className="mt-6 rounded-2xl border border-line p-5"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-mint text-brand"><Clock3 className="size-5" /></span><div><p className="text-xs text-muted">Schedule</p><p className="font-bold">{medication.frequency}</p><p className="text-xs text-muted">{medication.time}</p></div></div></div><div className="mt-6"><div className="flex items-center justify-between"><h3 className="font-bold">30-day adherence</h3><span className="text-sm font-bold text-brand">{loading ? "..." : `${percent}%`}</span></div><div className="mt-4 grid grid-cols-10 gap-1.5">{loading ? <div className="col-span-10 flex justify-center py-4"><Loader2 className="size-4 animate-spin text-muted" /></div> : adherence.map((value, index) => <span key={index} className={`h-5 rounded-sm ${value === 100 ? 'bg-brand' : 'bg-surface'}`} />)}</div><div className="mt-3 flex justify-between text-[11px] text-muted"><span>30 days ago</span><span>Today</span></div></div><div className="mt-7 rounded-2xl border border-brand/20 bg-brand/5 p-5"><div className="flex gap-3"><Sparkles className="mt-0.5 size-5 shrink-0 text-brand" /><div><p className="text-sm font-bold">MediVault insight</p><p className="mt-1 text-xs leading-5 text-muted">Your adherence is tracked automatically. Taking your medication regularly helps maintain a solid streak!</p></div></div></div></aside></div>
}

function SetupMedicationModal({ item, onClose, onSetup, members }: { item: any, onClose: () => void; onSetup: () => void; members: any[] }) {
  const [stock, setStock] = useState('30')
  const [threshold, setThreshold] = useState('10')
  const [frequency, setFrequency] = useState('Once daily')
  const [time, setTime] = useState('8:00 AM')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await api.post(`/prescriptions/items/${item.id}/setup`, {
        name: item.medicationName,
        dose: item.dosage,
        currentStock: Number(stock) || 0,
        refillThreshold: Number(threshold) || 0,
        frequency,
        time
      });
      onSetup();
      onClose();
    } catch (err) {
      console.error(err);
    }
  }
  return <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4 backdrop-blur-sm"><div className="w-full max-w-xl rounded-3xl border border-line bg-card p-6 shadow-float sm:p-8" role="dialog" aria-modal="true"><div className="flex items-start justify-between gap-4"><div><span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand"><Package className="size-5" /></span><h2 className="mt-4 font-serif text-2xl font-bold">Setup inventory for {item.medicationName}</h2><p className="mt-1 text-sm text-muted">This medication was extracted from a recent prescription.</p></div><button onClick={onClose} aria-label="Close dialog" className="rounded-xl p-2 text-muted hover:bg-surface"><X className="size-5" /></button></div><form onSubmit={submit} className="mt-7 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-xs font-bold">Current stock<input type="number" min="0" value={stock} onChange={(event) => setStock(event.target.value)} className="auth-input" /></label><label className="grid gap-2 text-xs font-bold">Refill threshold<input type="number" min="0" value={threshold} onChange={(event) => setThreshold(event.target.value)} className="auth-input" /></label><label className="grid gap-2 text-xs font-bold">Frequency<select value={frequency} onChange={(event) => setFrequency(event.target.value)} className="auth-input"><option>Once daily</option><option>Twice daily</option><option>Every 12 hours</option><option>As needed</option></select></label><label className="grid gap-2 text-xs font-bold">Reminder time<input value={time} onChange={(event) => setTime(event.target.value)} className="auth-input" /></label><div className="mt-2 flex justify-end gap-3 sm:col-span-2"><button type="button" onClick={onClose} className="button-secondary">Cancel</button><button className="button-primary">Add to Inventory <ArrowRight className="size-4" /></button></div></form></div></div>
}

export function MedicationsHubPage() {
  const [medications, setMedications] = useState<Medication[]>([])
  const [schedule, setSchedule] = useState<Dose[]>([])
  const [members, setMembers] = useState<any[]>([])
  const [taken, setTaken] = useState<number[]>([])
  const [filter, setFilter] = useState('All members')
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null)
  const [refilled, setRefilled] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [pendingItems, setPendingItems] = useState<any[]>([])
  const [setupItem, setSetupItem] = useState<any | null>(null)
  
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [medsRes, scheduleRes, familyRes, pendingRes] = await Promise.all([
        api.get('/medications'),
        api.get('/medications/schedule'),
        api.get('/family'),
        api.get('/prescriptions/pending')
      ]);
      setMedications(medsRes.data);
      setSchedule(scheduleRes.data);
      setMembers(familyRes.data);
      setTaken(scheduleRes.data.filter((d: any) => d.status === 'TAKEN').map((d: any) => d.id));
      setPendingItems(pendingRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  const activeMeds = useMemo(() => medications.filter(m => m.frequency !== 'As needed'), [medications])
  const inventoryMeds = useMemo(() => medications.filter(m => m.frequency === 'As needed'), [medications])
  
  const filtered = useMemo(() => activeMeds.filter((item) => (filter === 'All members' || item.member === filter) && `${item.name} ${item.member}`.toLowerCase().includes(query.toLowerCase())), [activeMeds, filter, query])
  const filteredInventory = useMemo(() => inventoryMeds.filter((item) => (filter === 'All members' || item.member === filter) && `${item.name} ${item.member}`.toLowerCase().includes(query.toLowerCase())), [inventoryMeds, filter, query])
  const lowStock = medications.filter((item) => item.status === 'Low stock')
  
  const toggleDose = async (dose: Dose) => {
    const isTaken = taken.includes(dose.id);
    if (isTaken) return; // Prevent unticking
    const newStatus = 'TAKEN';
    
    // Optimistic UI update
    setTaken((current) => isTaken ? current.filter((id) => id !== dose.id) : [...current, dose.id]);
    
    try {
      await api.post(`/medications/logs/${dose.medicationId}?time=${encodeURIComponent(dose.time)}&status=${newStatus}`);
      // Reload meds to get updated stock
      const medsRes = await api.get('/medications');
      setMedications(medsRes.data);
    } catch (err) {
      console.error(err);
      // Revert on error
      setTaken((current) => !isTaken ? current.filter((id) => id !== dose.id) : [...current, dose.id]);
    }
  }
  
  const logRefill = async (id: number) => { 
    const amountStr = window.prompt("How many doses are you adding?");
    if (!amountStr) return;
    const amount = parseInt(amountStr, 10);
    if (isNaN(amount) || amount <= 0) return;
    
    try {
      const response = await api.post(`/medications/${id}/refill`, { amount });
      setRefilled((current) => current.includes(id) ? current : [...current, id]); 
      setMedications((current) => current.map((item) => item.id === id ? response.data : item));
    } catch (err) {
      console.error(err);
    }
  }

  const takeInventoryDose = async (medId: number) => {
    try {
      const timeStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true });
      await api.post(`/medications/logs/${medId}?time=${encodeURIComponent(timeStr)}&status=TAKEN`);
      // Reload meds to get updated stock
      const medsRes = await api.get('/medications');
      setMedications(medsRes.data);
      alert('Dose logged for today!');
    } catch (err) {
      console.error(err);
      alert('Failed to log dose');
    }
  }

  if (isLoading) return <DashboardShell active="Medications"><div className="flex h-64 items-center justify-center"><Loader2 className="size-8 animate-spin text-brand" /></div></DashboardShell>

  return <DashboardShell active="Medications"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-brand">Medication management</p><h1 className="mt-2 font-serif text-4xl font-bold tracking-tight">Medications hub</h1><p className="mt-2 max-w-xl text-muted">Stay ahead of every dose, refill, and prescription for your family.</p></div><button onClick={() => setShowAdd(true)} className="button-primary"><Plus className="size-4" />Add medication</button></div><div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="feature-card bg-card"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-muted">Today&apos;s adherence</span><CheckCircle2 className="size-5 text-brand" /></div><p className="mt-3 font-serif text-3xl font-bold">{taken.length}<span className="text-lg text-muted"> / {schedule.length}</span></p><p className="mt-1 text-xs text-brand">{schedule.length > 0 && taken.length === schedule.length ? 'All doses completed' : "Keep going, you're on track"}</p></div><div className="feature-card bg-card"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-muted">Active medications</span><Pill className="size-5 text-brand" /></div><p className="mt-3 font-serif text-3xl font-bold">{medications.length}</p><p className="mt-1 text-xs text-muted">Across family</p></div><div className="feature-card bg-card"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-muted">Refill alerts</span><AlertTriangle className="size-5 text-amber-600" /></div><p className="mt-3 font-serif text-3xl font-bold">{lowStock.length}</p><p className="mt-1 text-xs text-amber-700">Needs your attention</p></div></div><div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]"><section className="feature-card bg-card"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex items-center gap-2"><Clock3 className="size-5 text-brand" /><h2 className="font-serif text-2xl font-bold">Today&apos;s schedule</h2></div><p className="mt-1 text-sm text-muted">Tap a dose when it&apos;s complete.</p></div><span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand">{taken.length}/{schedule.length} complete</span></div><div className="mt-6 space-y-3">{schedule.map((dose) => <button key={dose.id} onClick={() => toggleDose(dose)} className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${taken.includes(dose.id) ? 'border-brand/20 bg-brand/5' : 'border-line bg-card hover:border-brand/30'}`}><span className="text-xs font-bold text-muted">{dose.time}</span><span className={`grid size-10 place-items-center rounded-full text-xs font-bold ${dose.tone}`}>{dose.initials}</span><span className="min-w-0 flex-1"><span className="block text-sm font-bold">{dose.name} <span className="font-normal text-muted">{dose.dose}</span></span><span className="mt-1 block text-xs text-muted">{dose.member}</span></span><span className={`grid size-7 place-items-center rounded-full border ${taken.includes(dose.id) ? 'border-brand bg-brand text-brand-foreground' : 'border-line text-transparent'}`}><Check className="size-4" /></span></button>)}{schedule.length === 0 && <p className="py-4 text-center text-sm text-muted">No doses scheduled for today.</p>}</div></section><aside className="feature-card bg-card"><div className="flex items-center gap-2"><AlertTriangle className="size-5 text-amber-600" /><h2 className="font-serif text-2xl font-bold">Refill alerts</h2></div><p className="mt-1 text-sm text-muted">Stay stocked before it becomes urgent.</p><div className="mt-5 space-y-3">{lowStock.map((item) => <div key={item.id} className="rounded-2xl border border-line p-4"><div className="flex items-start gap-3"><span className={`grid size-9 place-items-center rounded-full text-xs font-bold ${item.tone}`}>{item.initials}</span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{item.name}</p><p className="mt-1 text-xs text-muted">{item.member} · {item.stock} doses left</p></div><button onClick={() => logRefill(item.id)} className="text-xs font-bold text-brand">{refilled.includes(item.id) ? 'Logged' : 'Log refill'}</button></div></div>)}{lowStock.length === 0 && <p className="py-4 text-center text-sm text-muted">All medications are stocked.</p>}</div></aside></div>

{pendingItems.length > 0 && (
  <section className="mt-6 feature-card bg-card border-brand/30">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="font-serif text-2xl font-bold flex items-center gap-2"><Sparkles className="size-5 text-brand" /> Pending Setup</h2>
        <p className="mt-1 text-sm text-muted">These medications were extracted from recent prescriptions. Set up their inventory and schedule.</p>
      </div>
    </div>
    <div className="mt-5 divide-y divide-line">
      {pendingItems.map((item) => (
        <div key={item.id} className="flex flex-wrap items-center gap-4 py-4">
          <span className="grid size-10 place-items-center rounded-full text-xs font-bold bg-brand/10 text-brand"><Package className="size-4" /></span>
          <div className="min-w-40 flex-1">
            <p className="font-bold">{item.medicationName} <span className="font-normal text-muted">{item.dosage}</span></p>
            <p className="mt-1 text-xs text-brand">Extracted from Prescription</p>
          </div>
          <button onClick={() => setSetupItem(item)} className="button-primary text-sm py-1.5">Setup Inventory</button>
        </div>
      ))}
    </div>
  </section>
)}

<section className="mt-6 feature-card bg-card"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-serif text-2xl font-bold">Active medications</h2><p className="mt-1 text-sm text-muted">Search, filter, and open a medication for details.</p></div><div className="flex flex-wrap gap-2"><label className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><input value={query} onChange={(event) => setQuery(event.target.value)} className="auth-input h-10 w-48 pl-9" placeholder="Search medication" /></label><label className="relative"><Filter className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><select value={filter} onChange={(event) => setFilter(event.target.value)} className="auth-input h-10 w-40 pl-9"><option>All members</option>{members.map(m => <option key={m.id}>{m.name}</option>)}</select></label></div></div><div className="mt-5 divide-y divide-line">{filtered.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-4 py-4"><span className={`grid size-10 place-items-center rounded-full text-xs font-bold ${item.tone}`}>{item.initials}</span><div className="min-w-40 flex-1"><p className="font-bold">{item.name} <span className="font-normal text-muted">{item.dose}</span></p><p className="mt-1 text-xs text-muted">{item.member} · {item.frequency} · {item.time}</p></div><span className="hidden text-sm font-semibold sm:block">{item.stock} doses</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${item.status === 'Low stock' ? 'bg-accent-yellow text-amber-700' : 'bg-mint text-brand'}`}>{refilled.includes(item.id) ? 'Refilled' : item.status}</span>{item.status === 'Low stock' && <button onClick={() => logRefill(item.id)} className="text-xs font-bold text-brand">Log refill</button>}<button onClick={() => setSelectedMedication(item)} aria-label={`View ${item.name} details`} className="rounded-xl border border-line p-2 text-muted hover:bg-surface"><Ellipsis className="size-4" /></button></div>)}{filtered.length === 0 && <p className="py-8 text-center text-sm text-muted">No active medications match your search.</p>}</div></section>

{filteredInventory.length > 0 && (
  <section className="mt-6 feature-card bg-card border-dashed">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="font-serif text-2xl font-bold flex items-center gap-2"><Package className="size-5 text-muted" /> Emergency & Inventory</h2>
        <p className="mt-1 text-sm text-muted">As-needed medications and general supplies kept in stock.</p>
      </div>
    </div>
    <div className="mt-5 divide-y divide-line">
      {filteredInventory.map((item) => (
        <div key={item.id} className="flex flex-wrap items-center gap-4 py-4">
          <span className={`grid size-10 place-items-center rounded-full text-xs font-bold bg-surface text-muted`}><Package className="size-5" /></span>
          <div className="min-w-40 flex-1">
            <p className="font-bold">{item.name} <span className="font-normal text-muted">{item.dose}</span></p>
            <p className="mt-1 text-xs text-muted">
              {item.stock} doses in stock
              {item.expiryDate && ` · Expires ${item.expiryDate}`}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${item.status === 'Low stock' ? 'bg-accent-yellow text-amber-700' : 'bg-surface text-muted'}`}>{refilled.includes(item.id) ? 'Refilled' : item.status}</span>
          <button onClick={() => takeInventoryDose(item.id)} className="button-primary text-sm py-1.5">Take today</button>
          <button onClick={() => setSelectedMedication(item)} aria-label={`View ${item.name} details`} className="rounded-xl border border-line p-2 text-muted hover:bg-surface"><Ellipsis className="size-4" /></button>
        </div>
      ))}
    </div>
  </section>
)}

<section className="mt-6 rounded-2xl border border-brand/15 bg-brand/5 p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex gap-3"><History className="mt-0.5 size-5 text-brand" /><div><h2 className="font-bold">Medication history</h2><p className="mt-1 text-sm text-muted">Review adherence and refill activity for every family member.</p></div></div><button className="button-secondary">View history <ArrowRight className="size-4" /></button></div></section>{showAdd && <AddMedicationModal members={members} onClose={() => setShowAdd(false)} onAdd={(medication) => { setMedications((current) => [...current, medication]); loadData(); }} />}{selectedMedication && <MedicationDetails medication={selectedMedication} onClose={() => setSelectedMedication(null)} />}{setupItem && <SetupMedicationModal item={setupItem} onClose={() => setSetupItem(null)} onSetup={() => { loadData(); }} members={members} />}</DashboardShell>
}
