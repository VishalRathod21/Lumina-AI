import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Lock, Save, Shield, Bell, Check } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user)
  const [saved, setSaved] = useState(false)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-[var(--text-primary)] space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-1 pb-4 border-b border-[var(--border)]"
      >
        <span className="mono-label text-[11px] text-[var(--text-faint)]">PREFERENCES</span>
        <h1 className="font-sans text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
          Account Settings
        </h1>
        <p className="font-reading text-sm text-[var(--text-secondary)]">
          Manage your personal profile, credentials, and notification preferences.
        </p>
      </motion.div>

      <div className="space-y-6">
        {/* Profile Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="bento-card p-6 space-y-4 bg-[var(--surface)] border border-[var(--border)]"
        >
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
            <User className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Profile Details
            </h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="mono-label text-[11px] text-[var(--text-secondary)] block">
                Display name
              </label>
              <input
                id="settings-name"
                defaultValue={user?.name}
                className="w-full px-3 py-2 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
                placeholder="Your name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="mono-label text-[11px] text-[var(--text-secondary)] block">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-faint)]" />
                <input
                  id="settings-email"
                  defaultValue={user?.email}
                  type="email"
                  className="w-full pl-9 pr-3 py-2 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
                  placeholder="your@email.com"
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Security Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bento-card p-6 space-y-4 bg-[var(--surface)] border border-[var(--border)]"
        >
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
            <Shield className="w-4 h-4 text-[var(--text-faint)]" />
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Security & Credentials
            </h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="mono-label text-[11px] text-[var(--text-secondary)] block">
                New password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-faint)]" />
                <input
                  id="settings-password"
                  type="password"
                  className="w-full pl-9 pr-3 py-2 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
                  placeholder="Leave blank to keep current password"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="mono-label text-[11px] text-[var(--text-secondary)] block">
                Confirm new password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-faint)]" />
                <input
                  id="settings-password-confirm"
                  type="password"
                  className="w-full pl-9 pr-3 py-2 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
                  placeholder="Repeat new password"
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Preferences Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="bento-card p-6 space-y-4 bg-[var(--surface)] border border-[var(--border)]"
        >
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
            <Bell className="w-4 h-4 text-[var(--text-faint)]" />
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Notifications & Digest
            </h2>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {[
              { id: 'pref-daily', label: 'Daily learning reminders', sub: 'Receive prompts to maintain your learning streak', defaultChecked: true },
              { id: 'pref-quiz', label: 'Recall score digests', sub: 'Weekly automated performance and retention summary', defaultChecked: true },
              { id: 'pref-news', label: 'Product changelog', sub: 'Updates on new features and document parser improvements', defaultChecked: false },
            ].map(pref => (
              <label
                key={pref.id}
                className="flex items-center justify-between py-3 cursor-pointer group"
              >
                <div>
                  <p className="font-sans text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {pref.label}
                  </p>
                  <p className="font-reading text-[11px] text-[var(--text-faint)]">
                    {pref.sub}
                  </p>
                </div>
                <input
                  id={pref.id}
                  type="checkbox"
                  defaultChecked={pref.defaultChecked}
                  className="w-4 h-4 accent-[var(--accent)] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </motion.section>

        {/* Save CTA */}
        <div className="flex justify-end pt-2">
          <button
            id="settings-save"
            onClick={handleSave}
            className="btn-primary btn-primary-sm gap-2"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 text-black" />
                <span>Changes Saved</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-black" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
