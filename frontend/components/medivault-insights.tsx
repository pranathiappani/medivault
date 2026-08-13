'use client'

import { useState, useEffect } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Activity, ArrowUpRight, Check, HeartPulse, Plus, Save, ShieldCheck, Sparkles, UserRound, Loader2 } from "lucide-react"
import { DashboardShell, PageHeader, Metric, Modal } from "./medivault-dashboard"
import api from '@/lib/api'

// Mock vitals for the chart since we don't have enough historical data yet
const mockVitals = [
  { month: "Jan", score: 72 }, 
  { month: "Feb", score: 78 }, 
  { month: "Mar", score: 76 }, 
  { month: "Apr", score: 84 }, 
  { month: "May", score: 88 }, 
  { month: "Jun", score: 91 }
]

export function InsightsPage() {
  const [showLog, setShowLog] = useState(false)
  const [logged, setLogged] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [members, setMembers] = useState<any[]>([])
  const [metrics, setMetrics] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Form State
  const [memberId, setMemberId] = useState('')
  const [metricType, setMetricType] = useState('Sleep')
  const [metricValue, setMetricValue] = useState('')

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [memRes, metRes] = await Promise.all([
        api.get('/family'),
        api.get('/metrics')
      ]);
      setMembers(memRes.data);
      setMetrics(metRes.data);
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
    if (!metricValue) return;

    setIsSubmitting(true);
    try {
      const res = await api.post('/metrics', {
        memberId: Number(memberId),
        metricType,
        metricValue
      });
      setMetrics(current => [...current, res.data]);
      setShowLog(false);
      setLogged(true);
      setMetricValue('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <DashboardShell active="Health insights"><div className="flex h-64 items-center justify-center"><Loader2 className="size-8 animate-spin text-brand" /></div></DashboardShell>

  // Compute some dynamic stats if possible, otherwise fallback to mock
  const totalLogs = metrics.length;
  const recentLogs = metrics.filter(m => new Date(m.recordedTimestamp).getMonth() === new Date().getMonth()).length;

  return (
    <DashboardShell active="Health insights">
      <main className="space-y-8 p-5 sm:p-8">
        <PageHeader 
          eyebrow="Family wellness" 
          title="Health insights" 
          copy="See the patterns behind your family's health and turn everyday data into clearer next steps." 
          action={
            <button onClick={() => setShowLog(true)} className="button-primary">
              <Plus className="size-4" />Log a metric
            </button>
          } 
        />
        
        {logged && (
          <div className="flex items-center gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4 text-sm text-brand">
            <Check className="size-5" />
            New wellness metric added to your family timeline.
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-3">
          <Metric icon={HeartPulse} label="Family wellness score" value="91%" note="Up 8% from last month" />
          <Metric icon={Activity} label="Total logs" value={totalLogs.toString()} note={`${recentLogs} logs this month`} tone="blue" />
          <Metric icon={ShieldCheck} label="Care plan progress" value="84%" note="2 actions due this week" tone="coral" />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <section className="rounded-3xl border border-line bg-card p-5 shadow-panel sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted">Wellness trend</p>
                <h2 className="mt-1 font-serif text-2xl font-bold">Family wellness score</h2>
              </div>
              <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">Last 6 months</span>
            </div>
            
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockVitals} margin={{ left: -18, right: 8, top: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="wellnessFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="var(--brand)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} />
                  <YAxis domain={[50, 100]} axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 14, border: "1px solid var(--line)", background: "var(--card)" }} />
                  <Area type="monotone" dataKey="score" stroke="var(--brand)" strokeWidth={3} fill="url(#wellnessFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-3xl bg-ink p-6 text-white shadow-panel">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-white/10">
              <Sparkles className="size-5 text-accent-yellow" />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-white/55">AI health summary</p>
            <h2 className="mt-2 font-serif text-2xl font-bold">You're building healthy momentum.</h2>
            <p className="mt-4 text-sm leading-6 text-white/65">
              Your family's wellness score has improved steadily. Sleep consistency and medication adherence are your strongest signals this month.
            </p>
            <button className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-accent-yellow">
              View recommendations <ArrowUpRight className="size-4" />
            </button>
          </section>
        </div>

        <section className="grid gap-5 md:grid-cols-3">
          {[
            { icon: UserRound, title: "Sleep rhythm", value: "Strong", copy: "The family average is up 42 minutes since April." }, 
            { icon: HeartPulse, title: "Movement", value: "On track", copy: "Two members met their weekly movement goal." }, 
            { icon: ShieldCheck, title: "Preventive care", value: "2 actions", copy: "Review upcoming vaccinations and check-ups." }
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-card p-5">
              <item.icon className="size-5 text-brand" />
              <p className="mt-5 text-xs font-semibold text-muted">{item.title}</p>
              <p className="mt-1 text-lg font-bold">{item.value}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{item.copy}</p>
            </div>
          ))}
        </section>
      </main>

      {showLog && (
        <Modal title="Log a wellness metric" onClose={() => setShowLog(false)}>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm font-semibold">
              Family member
              <select required value={memberId} onChange={(e) => setMemberId(e.target.value)} className="auth-input mt-2">
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Metric
              <select required value={metricType} onChange={(e) => setMetricType(e.target.value)} className="auth-input mt-2">
                <option value="Sleep">Sleep</option>
                <option value="Weight">Weight</option>
                <option value="Blood pressure">Blood pressure</option>
                <option value="Mood">Mood</option>
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Value
              <input required value={metricValue} onChange={(e) => setMetricValue(e.target.value)} placeholder="e.g. 8 hours" className="auth-input mt-2" />
            </label>
            <button disabled={isSubmitting} className="button-primary w-full justify-center">
              {isSubmitting ? 'Adding...' : 'Add to timeline'} <Save className="size-4" />
            </button>
          </form>
        </Modal>
      )}
    </DashboardShell>
  )
}
