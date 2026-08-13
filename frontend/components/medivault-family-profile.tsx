'use client'

import { useState, useEffect } from "react"
import { ArrowLeft, Clock3, FileText, Pill, CalendarDays, Loader2, HeartPulse, UserCircle } from "lucide-react"
import { DashboardShell, PageHeader, Metric } from "./medivault-dashboard"
import api from '@/lib/api'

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
    status: "Healthy"
  };
}

export function FamilyProfilePage({ memberId }: { memberId: string }) {
  const [member, setMember] = useState<any>(null)
  const [medications, setMedications] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [records, setRecords] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData();
  }, [memberId]);

  const loadData = async () => {
    try {
      const [memRes, medRes, aptRes, recRes] = await Promise.all([
        api.get('/family'),
        api.get('/medications'),
        api.get('/appointments'),
        api.get('/records')
      ]);

      const foundMember = memRes.data.find((m: any) => m.id.toString() === memberId);
      if (foundMember) {
        const formatted = formatMember(foundMember);
        setMember(formatted);

        // Filter data by member name (since the DTOs return the formatted name, we match on name)
        setMedications(medRes.data.filter((m: any) => m.member === formatted.name));
        setAppointments(aptRes.data.filter((a: any) => a.member === formatted.name));
        setRecords(recRes.data.filter((r: any) => r.member === formatted.name));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) return <DashboardShell active="Family"><div className="flex h-64 items-center justify-center"><Loader2 className="size-8 animate-spin text-brand" /></div></DashboardShell>
  if (!member) return <DashboardShell active="Family"><div className="flex h-64 flex-col items-center justify-center gap-4"><p>Member not found.</p><a href="/dashboard/family" className="button-primary"><ArrowLeft className="size-4" /> Back to Family</a></div></DashboardShell>

  const upcomingAppointments = appointments.filter(a => a.status === 'SCHEDULED');

  return (
    <DashboardShell active="Family">
      <main className="space-y-8 p-5 sm:p-8">
        <div className="flex items-center gap-4">
          <a href="/dashboard/family" aria-label="Back to Family" className="rounded-xl border border-line bg-card p-2 text-muted hover:bg-surface transition">
            <ArrowLeft className="size-5" />
          </a>
          <PageHeader 
            eyebrow="Profile Overview" 
            title={member.name} 
            copy={`${member.relation} · ${member.age} · Blood Type ${member.blood}`} 
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Metric icon={Pill} label="Active Medications" value={medications.length.toString()} note="Currently taking" />
          <Metric icon={CalendarDays} label="Upcoming Appointments" value={upcomingAppointments.length.toString()} note="Scheduled visits" tone="blue" />
          <Metric icon={FileText} label="Clinical Records" value={records.length.toString()} note="Documents securely stored" tone="coral" />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
          <section className="rounded-3xl border border-line bg-card p-5 shadow-panel sm:p-6">
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <span className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand">
                <Pill className="size-5" />
              </span>
              <h2 className="font-serif text-2xl font-bold">Medications</h2>
            </div>
            
            <div className="mt-5 space-y-3">
              {medications.length === 0 && <p className="py-4 text-sm text-muted">No active medications.</p>}
              
              {medications.map((med) => (
                <div key={med.id} className="rounded-2xl border border-line p-4 transition hover:border-brand/30">
                  <div className="flex items-center justify-between">
                    <p className="font-bold">{med.name} <span className="font-normal text-muted">{med.dosage}</span></p>
                    <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand">Daily</span>
                  </div>
                  <p className="mt-2 text-sm text-muted">Instructions: {med.instructions}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="space-y-5">
            <section className="rounded-3xl border border-line bg-card p-5 shadow-panel sm:p-6">
              <div className="flex items-center gap-3 border-b border-line pb-4">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-blue/15 text-accent-blue">
                  <CalendarDays className="size-5" />
                </span>
                <h2 className="font-serif text-2xl font-bold">Upcoming Visits</h2>
              </div>
              
              <div className="mt-5 space-y-3">
                {upcomingAppointments.length === 0 && <p className="py-4 text-sm text-muted">No upcoming appointments.</p>}
                
                {upcomingAppointments.map((apt) => {
                  const dateObj = new Date(apt.appointmentTimestamp);
                  const dateStr = dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
                  const timeStr = dateObj.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

                  return (
                    <div key={apt.id} className="rounded-2xl border border-line p-4 transition hover:border-brand/30">
                      <p className="font-bold">{apt.doctorName}</p>
                      <p className="mt-1 text-sm text-muted">{apt.specialty} · {apt.location || 'In person'}</p>
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <Clock3 className="size-3.5" />{dateStr} at {timeStr}
                      </p>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-line bg-card p-5 shadow-panel sm:p-6">
              <div className="flex items-center gap-3 border-b border-line pb-4">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-coral/15 text-accent-coral">
                  <FileText className="size-5" />
                </span>
                <h2 className="font-serif text-2xl font-bold">Recent Records</h2>
              </div>
              
              <div className="mt-5 space-y-3">
                {records.length === 0 && <p className="py-4 text-sm text-muted">No records uploaded.</p>}
                
                {records.slice(0, 3).map((record) => (
                  <div key={record.id} className="flex items-center gap-4 rounded-2xl border border-line p-4 transition hover:border-brand/30">
                    <FileText className="size-5 text-muted" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{record.title}</p>
                      <p className="mt-1 text-xs text-muted">{record.type} · {record.date}</p>
                    </div>
                  </div>
                ))}
                
                {records.length > 3 && (
                  <a href="/dashboard/records" className="block w-full rounded-xl bg-surface py-2.5 text-center text-sm font-bold text-brand hover:bg-brand/5">
                    View all {records.length} records
                  </a>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </DashboardShell>
  )
}
