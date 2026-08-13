'use client'

import { useState, useEffect, useRef } from "react"
import { ArrowUpRight, Check, FileText, ShieldCheck, Upload, Loader2, X, Pill, ArrowRight, Plus } from "lucide-react"
import { DashboardShell, PageHeader, Modal } from "./medivault-dashboard"
import api from '@/lib/api'

function AddMedicationModal({ onClose, members, defaultMemberId }: { onClose: () => void; members: any[]; defaultMemberId: string }) {
  const [name, setName] = useState('')
  const [dose, setDose] = useState('')
  const [type, setType] = useState<'Scheduled' | 'Inventory only'>('Scheduled')
  const [expiryDate, setExpiryDate] = useState('')
  const [frequency, setFrequency] = useState('Once daily')
  const [time, setTime] = useState('8:00 AM')
  const [time2, setTime2] = useState('8:00 PM')
  const [time3, setTime3] = useState('2:00 PM')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !dose.trim()) return
    
    setIsSubmitting(true)
    try {
      let finalTime = type === 'Inventory only' ? 'N/A' : time;
      if (type === 'Scheduled') {
        if (frequency === 'Twice daily') finalTime = `${time} / ${time2}`;
        else if (frequency === 'Thrice daily') finalTime = `${time} / ${time3} / ${time2}`;
      }

      await api.post('/medications', {
        name,
        dose,
        memberId: type === 'Inventory only' ? (members[0]?.id || 0) : Number(memberId),
        currentStock: Number(stock) || 0,
        refillThreshold: Number(threshold) || 0,
        frequency: type === 'Inventory only' ? 'As needed' : frequency,
        time: finalTime,
        expiryDate: type === 'Inventory only' && expiryDate ? expiryDate : null
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false)
    }
  }
  return <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4 backdrop-blur-sm"><div className="w-full max-w-xl rounded-3xl border border-line bg-card p-6 shadow-float sm:p-8" role="dialog" aria-modal="true"><div className="flex items-start justify-between gap-4"><div><span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand"><Pill className="size-5" /></span><h2 className="mt-4 font-serif text-2xl font-bold">Add medication manually</h2><p className="mt-1 text-sm text-muted">Create a schedule from this prescription.</p></div><button onClick={onClose} aria-label="Close dialog" className="rounded-xl p-2 text-muted hover:bg-surface"><X className="size-5" /></button></div><form onSubmit={submit} className="mt-7 grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2 flex gap-4"><label className="flex items-center gap-2 text-sm font-bold cursor-pointer"><input type="radio" checked={type === 'Scheduled'} onChange={() => setType('Scheduled')} className="text-brand focus:ring-brand accent-brand" /> Scheduled Medication</label><label className="flex items-center gap-2 text-sm font-bold cursor-pointer"><input type="radio" checked={type === 'Inventory only'} onChange={() => setType('Inventory only')} className="text-brand focus:ring-brand accent-brand" /> Emergency / Inventory Only</label></div><label className="grid gap-2 text-xs font-bold sm:col-span-2">Medication name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Atorvastatin" className="auth-input" /></label><label className="grid gap-2 text-xs font-bold">Dosage<input required value={dose} onChange={(event) => setDose(event.target.value)} placeholder="e.g. 20 mg" className="auth-input" /></label>{type === 'Scheduled' && <label className="grid gap-2 text-xs font-bold">For family member<select value={memberId} onChange={(event) => setMemberId(event.target.value)} className="auth-input">{members.map(m => <option key={m.id} value={m.id}>{m.name || `${m.firstName} ${m.lastName}`}</option>)}</select></label>}<label className="grid gap-2 text-xs font-bold">Quantity bought<input type="number" min="0" value={stock} onChange={(event) => setStock(event.target.value)} className="auth-input" /></label><label className="grid gap-2 text-xs font-bold">Refill threshold<input type="number" min="0" value={threshold} onChange={(event) => setThreshold(event.target.value)} className="auth-input" /></label>{type === 'Inventory only' && <label className="grid gap-2 text-xs font-bold sm:col-span-2">Expiry Date (Optional)<input type="date" value={expiryDate} onChange={(event) => setExpiryDate(event.target.value)} className="auth-input" /></label>}{type === 'Scheduled' && <label className="grid gap-2 text-xs font-bold">Frequency<select value={frequency} onChange={(event) => setFrequency(event.target.value)} className="auth-input"><option>Once daily</option><option>Twice daily</option><option>Thrice daily</option></select></label>}{type === 'Scheduled' && <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2"><label className="grid gap-2 text-xs font-bold">Reminder time<input value={time} onChange={(event) => setTime(event.target.value)} className="auth-input" /></label>{(frequency === 'Twice daily' || frequency === 'Thrice daily') && <label className="grid gap-2 text-xs font-bold">2nd Reminder time<input value={time2} onChange={(event) => setTime2(event.target.value)} className="auth-input" /></label>}{frequency === 'Thrice daily' && <label className="grid gap-2 text-xs font-bold">3rd Reminder time<input value={time3} onChange={(event) => setTime3(event.target.value)} className="auth-input" /></label>}</div>}<div className="mt-2 flex justify-end gap-3 sm:col-span-2"><button type="button" onClick={onClose} className="button-secondary">Cancel</button><button disabled={isSubmitting} className="button-primary">Add medication <ArrowRight className="size-4" /></button></div></form></div></div>
}

export function RecordsPage() {
  const [filter, setFilter] = useState("All records")
  const [showUpload, setShowUpload] = useState(false)
  const [showAddMedication, setShowAddMedication] = useState<any>(null)
  const [uploaded, setUploaded] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [members, setMembers] = useState<any[]>([])
  const [records, setRecords] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Form State
  const [memberId, setMemberId] = useState('')
  const [recordType, setRecordType] = useState('Medical report')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFileName, setSelectedFileName] = useState('')

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [memRes, recRes] = await Promise.all([
        api.get('/family'),
        api.get('/records')
      ]);
      setMembers(memRes.data);
      setRecords(recRes.data);
      if (memRes.data.length > 0 && !memberId) {
        setMemberId(memRes.data[0].id.toString());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFileName(e.target.files[0].name);
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileInputRef.current?.files?.[0]) return;
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('memberId', memberId);
      formData.append('type', recordType);
      formData.append('file', fileInputRef.current.files[0]);

      const res = await api.post('/records/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setRecords(current => [res.data, ...current]);
      setShowUpload(false);
      setUploaded(true);
      setSelectedFileName('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <DashboardShell active="Prescriptions"><div className="flex h-64 items-center justify-center"><Loader2 className="size-8 animate-spin text-brand" /></div></DashboardShell>

  const visible = filter === "All records" ? records : records.filter((r) => r.type === filter)

  return (
    <DashboardShell active="Prescriptions">
      <main className="space-y-8 p-5 sm:p-8">
        <PageHeader 
          eyebrow="Private health library" 
          title="Clinical records" 
          copy="A secure, searchable home for your family's prescriptions, reports, and important medical documents." 
          action={<button onClick={() => setShowUpload(true)} className="button-primary"><Upload className="size-4" />Upload record</button>} 
        />
        
        {uploaded && (
          <div className="flex items-center gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4 text-sm text-brand">
            <Check className="size-5" />
            Record uploaded and added to your health library.
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {["All records", "Medical report", "Prescription", "Lab result", "Vaccination"].map((item) => (
            <button 
              key={item} 
              onClick={() => setFilter(item)} 
              className={`rounded-full border px-4 py-2 text-xs font-bold transition ${filter === item ? "border-brand bg-brand text-white" : "border-line bg-card text-muted hover:border-brand/30 hover:text-brand"}`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-panel">
          <div className="hidden grid-cols-[1.5fr_1fr_1fr_0.7fr_auto] gap-4 border-b border-line px-5 py-4 text-xs font-bold uppercase tracking-wider text-muted md:grid">
            <span>Document</span>
            <span>Member</span>
            <span>Added</span>
            <span>Size</span>
            <span />
          </div>
          
          {visible.length === 0 && <p className="py-8 text-center text-sm text-muted">No records found.</p>}
          
          {visible.map((record) => (
            <div key={record.id} className="grid gap-3 border-b border-line p-5 last:border-b-0 md:grid-cols-[1.5fr_1fr_1fr_0.7fr_auto] md:items-center md:gap-4 md:px-5 md:py-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand">
                  <FileText className="size-5" />
                </span>
                <div>
                  <p className="font-bold">{record.title}</p>
                  <p className="mt-1 text-xs text-muted">{record.type}</p>
                </div>
              </div>
              <p className="text-sm text-muted">{record.member}</p>
              <p className="text-sm text-muted">{record.date}</p>
              <p className="text-sm text-muted">{record.size}</p>
              <div className="flex items-center justify-end gap-2">
                {record.type === 'Prescription' && (
                  <button onClick={() => setShowAddMedication(record)} className="rounded-lg bg-brand/10 px-3 py-1.5 text-xs font-bold text-brand hover:bg-brand hover:text-brand-foreground transition">
                    Extract Medications
                  </button>
                )}
                <button aria-label={`Open ${record.title}`} className="rounded-xl p-2 text-muted hover:bg-surface hover:text-brand">
                  <ArrowUpRight className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-5">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" />
          <div>
            <p className="text-sm font-bold">Protected by MediVault security</p>
            <p className="mt-1 text-sm leading-6 text-muted">
              Your records are encrypted in transit and at rest, with access limited to your family workspace.
            </p>
          </div>
        </div>
      </main>

      {showUpload && (
        <Modal title="Upload a health record" onClose={() => setShowUpload(false)}>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-brand/30 bg-brand/5 px-5 text-center hover:bg-brand/10 transition">
              <Upload className="size-7 text-brand" />
              <span className="mt-3 text-sm font-bold">
                {selectedFileName ? selectedFileName : "Choose a document"}
              </span>
              <span className="mt-1 text-xs text-muted">PDF, JPG, or PNG up to 10 MB</span>
              <input required type="file" ref={fileInputRef} onChange={handleFileChange} className="sr-only" />
            </label>
            <label className="block text-sm font-semibold">
              Assign to
              <select required value={memberId} onChange={(e) => setMemberId(e.target.value)} className="auth-input mt-2">
                {members.map(m => <option key={m.id} value={m.id}>{m.name || `${m.firstName} ${m.lastName}`}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Record type
              <select required value={recordType} onChange={(e) => setRecordType(e.target.value)} className="auth-input mt-2">
                <option value="Medical report">Medical report</option>
                <option value="Prescription">Prescription</option>
                <option value="Lab result">Lab result</option>
                <option value="Vaccination">Vaccination</option>
              </select>
            </label>
            <button disabled={isSubmitting} className="button-primary w-full justify-center">
              {isSubmitting ? 'Uploading...' : 'Upload securely'} <ShieldCheck className="size-4" />
            </button>
          </form>
        </Modal>
      )}

      {showAddMedication && (
        <AddMedicationModal 
          onClose={() => setShowAddMedication(null)} 
          members={members} 
          defaultMemberId={members.find(m => `${m.firstName} ${m.lastName}` === showAddMedication.member)?.id || ''} 
        />
      )}
    </DashboardShell>
  )
}
