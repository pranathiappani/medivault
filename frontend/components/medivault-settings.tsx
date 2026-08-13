'use client'

import { useState } from "react"
import { Bell, Save, Settings, ShieldCheck } from "lucide-react"
import { DashboardShell, PageHeader } from "./medivault-dashboard"
import { useAuth } from "@/context/AuthContext"

export function SettingsPage() {
  const [saved, setSaved] = useState(false)
  const [notifications, setNotifications] = useState(true)
  const [security, setSecurity] = useState(true)
  const { user } = useAuth()

  // For a real app, we'd fetch this from the backend
  const email = user?.email || "john@medivault.demo"
  const firstName = "John"
  const lastName = "Doe"

  return (
    <DashboardShell active="Settings">
      <main className="space-y-8 p-5 sm:p-8">
        <PageHeader 
          eyebrow="Workspace preferences" 
          title="Settings" 
          copy="Control your family workspace, reminders, security preferences, and personal details." 
        />
        
        <div className="grid gap-5 lg:grid-cols-[0.7fr_1.3fr]">
          <aside className="rounded-3xl border border-line bg-card p-3 shadow-panel self-start sticky top-24">
            <button className="flex w-full items-center gap-3 rounded-2xl bg-brand/10 px-4 py-3 text-left text-sm font-bold text-brand">
              <Settings className="size-4" />
              Account settings
            </button>
            <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-muted hover:bg-surface transition">
              <Bell className="size-4" />
              Notifications
            </button>
            <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-muted hover:bg-surface transition">
              <ShieldCheck className="size-4" />
              Privacy & security
            </button>
          </aside>
          
          <div className="space-y-5">
            <section className="rounded-3xl border border-line bg-card p-5 shadow-panel sm:p-6">
              <h2 className="font-serif text-2xl font-bold">Profile information</h2>
              <p className="mt-2 text-sm text-muted">This information is used to personalize your family workspace.</p>
              
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  First name
                  <input defaultValue={firstName} className="auth-input mt-2" />
                </label>
                <label className="block text-sm font-semibold">
                  Last name
                  <input defaultValue={lastName} className="auth-input mt-2" />
                </label>
                <label className="block text-sm font-semibold sm:col-span-2">
                  Email address
                  <input defaultValue={email} type="email" disabled className="auth-input mt-2 opacity-75 cursor-not-allowed" />
                </label>
              </div>
            </section>
            
            <section className="rounded-3xl border border-line bg-card p-5 shadow-panel sm:p-6">
              <h2 className="font-serif text-2xl font-bold">Preferences</h2>
              <div className="mt-5 divide-y divide-line">
                {[
                  { label: "Care reminders", copy: "Receive notifications for doses and appointments.", value: notifications, set: setNotifications }, 
                  { label: "Extra security", copy: "Require a verification step on new devices.", value: security, set: setSecurity }
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-5 py-4 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-sm font-bold">{item.label}</p>
                      <p className="mt-1 text-sm text-muted">{item.copy}</p>
                    </div>
                    <button 
                      onClick={() => item.set(!item.value)} 
                      aria-pressed={item.value} 
                      className={`relative h-7 w-12 shrink-0 rounded-full transition ${item.value ? "bg-brand" : "bg-line"}`}
                    >
                      <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition ${item.value ? "left-6" : "left-1"}`} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
            
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button 
                onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 3000) }} 
                className="button-primary"
              >
                <Save className="size-4" />
                {saved ? "Changes saved" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </DashboardShell>
  )
}
