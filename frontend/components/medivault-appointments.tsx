'use client'

import { useState, useMemo, useEffect, type FormEvent } from 'react'
import { CalendarDays, MapPin, Plus, User, Stethoscope, Clock, FileText, CheckCircle2, Loader2, X, ArrowUpRight, Clock3, Filter, Bell, Check } from 'lucide-react'
import { DashboardShell, PageHeader, Modal } from './medivault-dashboard'
import api from '@/lib/api'

type Appointment = {
  id: number;
  member: string;
  initials: string;
  tone: string;
  doctorName: string;
  specialty: string;
  appointmentTimestamp: string;
  reason: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  location: string;
}

export function AppointmentsHubPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [members, setMembers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showBook, setShowBook] = useState(false)
  const [booked, setBooked] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [memberId, setMemberId] = useState('')
  const [doctorName, setDoctorName] = useState('')
  const [specialty, setSpecialty] = useState('Primary Care')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('09:00')
  const [reason, setReason] = useState('')
  const [location, setLocation] = useState('')

  // Prescription Workflow
  const [completingApt, setCompletingApt] = useState<number | null>(null)
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [aptRes, memRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/family')
      ]);
      setAppointments(aptRes.data);
      setMembers(memRes.data);
      if (memRes.data.length > 0 && !memberId) {
        setMemberId(memRes.data[0].id.toString());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorName || !date || !time) return;
    
    setIsSubmitting(true);
    try {
      const dateTime = new Date(`${date}T${time}:00`).toISOString();
      const res = await api.post('/appointments', {
        memberId: Number(memberId),
        doctorName,
        specialty,
        appointmentTimestamp: dateTime,
        reason,
        location
      });
      setAppointments(current => [...current, res.data]);
      setShowBook(false);
      setBooked(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  }

  const completeVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingApt || !prescriptionFile) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("appointmentId", completingApt.toString());
    formData.append("file", prescriptionFile);

    try {
      await api.post('/prescriptions/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setCompletingApt(null);
      setPrescriptionFile(null);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  }

  if (isLoading) return <DashboardShell active="Appointments"><div className="flex h-64 items-center justify-center"><Loader2 className="size-8 animate-spin text-brand" /></div></DashboardShell>

  const upcoming = appointments.filter(a => a.status === 'SCHEDULED');
  const past = appointments.filter(a => a.status !== 'SCHEDULED');

  return (
    <DashboardShell active="Appointments">
      <main className="space-y-8 p-5 sm:p-8">
        <PageHeader 
          eyebrow="Care calendar" 
          title="Appointments" 
          copy="Keep every visit, follow-up, and family care moment in one calm, organized view." 
          action={<button onClick={() => setShowBook(true)} className="button-primary"><Plus className="size-4" />Book appointment</button>} 
        />
        
        {booked && (
          <div className="flex items-center gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4 text-sm text-brand">
            <Check className="size-5" />
            Appointment request saved. We&apos;ll remind you before the visit.
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl border border-line bg-card p-5 shadow-panel sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted">Upcoming</p>
                <h2 className="mt-1 font-serif text-2xl font-bold">Your care calendar</h2>
              </div>
              <button className="rounded-xl border border-line p-2 text-muted hover:bg-surface" aria-label="Filter appointments">
                <Filter className="size-4" />
              </button>
            </div>
            
            <div className="mt-6 space-y-3">
              {upcoming.length === 0 && <p className="py-4 text-center text-sm text-muted">No upcoming appointments scheduled.</p>}
              
              {upcoming.map((apt) => {
                const dateObj = new Date(apt.appointmentTimestamp);
                const dateStr = dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
                const timeStr = dateObj.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
                const mon = dateObj.toLocaleDateString(undefined, { month: 'short' }).toUpperCase();
                const day = dateObj.getDate().toString();

                return (
                  <div key={apt.id} className="flex gap-4 rounded-2xl border border-line p-4">
                    <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand/10 text-center text-brand">
                      <span className="text-[10px] font-bold tracking-widest">{mon}</span>
                      <strong className="font-serif text-xl leading-5">{day}</strong>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold">{apt.doctorName}</p>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setCompletingApt(apt.id)} className="rounded-lg bg-surface px-2.5 py-1 text-[11px] font-bold text-ink hover:bg-brand/10 hover:text-brand transition">Complete Visit</button>
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold bg-brand/10 text-brand`}>Confirmed</span>
                        </div>
                      </div>
                      <p className="mt-1 text-sm text-muted">{apt.specialty} · For {apt.member}</p>
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <Clock3 className="size-3.5" />{timeStr} · {apt.location || 'In person'}
                      </p>
                      {apt.reason && <p className="mt-1 text-xs text-muted">{apt.reason}</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
          
          <aside className="rounded-3xl bg-brand p-6 text-white shadow-panel">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-white/15">
              <Bell className="size-5" />
            </div>
            <h2 className="mt-7 font-serif text-2xl font-bold">Never miss a follow-up.</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">
              MediVault keeps reminders, notes, and care instructions together so your family can arrive prepared.
            </p>
            <div className="mt-8 space-y-3 border-t border-white/15 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-white/70">Reminders on</span>
                <strong>4 active</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70">Next reminder</span>
                <strong>in 3 days</strong>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {showBook && (
        <Modal title="Book an appointment" onClose={() => setShowBook(false)}>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm font-semibold">
              Family member
              <select required value={memberId} onChange={(e) => setMemberId(e.target.value)} className="auth-input mt-2">
                {members.map(m => <option key={m.id} value={m.id}>{m.name || `${m.firstName} ${m.lastName}`}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Choose provider
              <input required value={doctorName} onChange={(e) => setDoctorName(e.target.value)} placeholder="e.g. Dr. Priya Shah" className="auth-input mt-2" />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-semibold">
                Specialty
                <input required value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="e.g. Pediatrician" className="auth-input mt-2" />
              </label>
              <label className="block text-sm font-semibold">
                Location
                <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Video or City Clinic" className="auth-input mt-2" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-semibold">
                Preferred date
                <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="auth-input mt-2" />
              </label>
              <label className="block text-sm font-semibold">
                Time
                <input required type="time" value={time} onChange={(e) => setTime(e.target.value)} className="auth-input mt-2" />
              </label>
            </div>
            <label className="block text-sm font-semibold">
              Reason
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Annual family check-up" className="auth-input mt-2 min-h-24 py-3" />
            </label>
            <button disabled={isSubmitting} className="button-primary w-full justify-center">
              {isSubmitting ? 'Saving...' : 'Save appointment'} <ArrowUpRight className="size-4" />
            </button>
          </form>
        </Modal>
      )}

      {completingApt && (
        <Modal title="Complete Visit" onClose={() => setCompletingApt(null)}>
          <form onSubmit={completeVisit} className="mt-6 space-y-4">
            <p className="text-sm text-muted">Upload the prescription document from this visit to automatically track the required medications.</p>
            <label className="block text-sm font-semibold">
              Upload Prescription
              <div className="mt-2 flex items-center justify-center rounded-2xl border border-dashed border-brand/30 bg-brand/5 p-8 transition hover:bg-brand/10">
                <input required type="file" onChange={(e) => e.target.files && setPrescriptionFile(e.target.files[0])} className="text-sm" accept="image/*,.pdf" />
              </div>
            </label>
            <div className="pt-4">
              <button disabled={isUploading} className="button-primary w-full justify-center disabled:opacity-50">
                {isUploading ? <Loader2 className="size-4 animate-spin" /> : "Save Visit & Prescription"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </DashboardShell>
  )
}
