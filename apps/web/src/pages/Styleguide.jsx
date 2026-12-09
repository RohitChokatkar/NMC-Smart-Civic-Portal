/**
 * Styleguide — temporary page (Phase 0) that displays every design token
 * from the Stitch export: colours, typography, spacing, and component samples.
 * Will be removed or hidden after Phase 2 when real screens are built.
 */
import { getStatusConfig, formatComplaintId } from '../lib/status'

/* ── Colour swatches ── */
const colourGroups = [
  {
    title: 'Primary',
    swatches: [
      { name: 'primary', css: 'var(--color-primary)', tw: 'bg-primary' },
      { name: 'on-primary', css: 'var(--color-on-primary)', tw: 'bg-on-primary' },
      { name: 'primary-container', css: 'var(--color-primary-container)', tw: 'bg-primary-container' },
      { name: 'on-primary-container', css: 'var(--color-on-primary-container)', tw: 'bg-on-primary-container' },
      { name: 'primary-fixed', css: 'var(--color-primary-fixed)', tw: 'bg-primary-fixed' },
      { name: 'primary-fixed-dim', css: 'var(--color-primary-fixed-dim)', tw: 'bg-primary-fixed-dim' },
    ],
  },
  {
    title: 'Secondary',
    swatches: [
      { name: 'secondary', css: 'var(--color-secondary)', tw: 'bg-secondary' },
      { name: 'on-secondary', css: 'var(--color-on-secondary)', tw: 'bg-on-secondary' },
      { name: 'secondary-container', css: 'var(--color-secondary-container)', tw: 'bg-secondary-container' },
      { name: 'secondary-fixed', css: 'var(--color-secondary-fixed)', tw: 'bg-secondary-fixed' },
      { name: 'secondary-fixed-dim', css: 'var(--color-secondary-fixed-dim)', tw: 'bg-secondary-fixed-dim' },
    ],
  },
  {
    title: 'Tertiary',
    swatches: [
      { name: 'tertiary', css: 'var(--color-tertiary)', tw: 'bg-tertiary' },
      { name: 'on-tertiary', css: 'var(--color-on-tertiary)', tw: 'bg-on-tertiary' },
      { name: 'tertiary-fixed', css: 'var(--color-tertiary-fixed)', tw: 'bg-tertiary-fixed' },
      { name: 'tertiary-fixed-dim', css: 'var(--color-tertiary-fixed-dim)', tw: 'bg-tertiary-fixed-dim' },
    ],
  },
  {
    title: 'Error',
    swatches: [
      { name: 'error', css: 'var(--color-error)', tw: 'bg-error' },
      { name: 'on-error', css: 'var(--color-on-error)', tw: 'bg-on-error' },
      { name: 'error-container', css: 'var(--color-error-container)', tw: 'bg-error-container' },
      { name: 'on-error-container', css: 'var(--color-on-error-container)', tw: 'bg-on-error-container' },
    ],
  },
  {
    title: 'Surface',
    swatches: [
      { name: 'surface', css: 'var(--color-surface)', tw: 'bg-surface' },
      { name: 'surface-dim', css: 'var(--color-surface-dim)', tw: 'bg-surface-dim' },
      { name: 'surface-container-lowest', css: 'var(--color-surface-container-lowest)', tw: 'bg-surface-container-lowest' },
      { name: 'surface-container-low', css: 'var(--color-surface-container-low)', tw: 'bg-surface-container-low' },
      { name: 'surface-container', css: 'var(--color-surface-container)', tw: 'bg-surface-container' },
      { name: 'surface-container-high', css: 'var(--color-surface-container-high)', tw: 'bg-surface-container-high' },
      { name: 'surface-container-highest', css: 'var(--color-surface-container-highest)', tw: 'bg-surface-container-highest' },
      { name: 'surface-variant', css: 'var(--color-surface-variant)', tw: 'bg-surface-variant' },
    ],
  },
  {
    title: 'On Surface & Outline',
    swatches: [
      { name: 'on-surface', css: 'var(--color-on-surface)', tw: 'bg-on-surface' },
      { name: 'on-surface-variant', css: 'var(--color-on-surface-variant)', tw: 'bg-on-surface-variant' },
      { name: 'outline', css: 'var(--color-outline)', tw: 'bg-outline' },
      { name: 'outline-variant', css: 'var(--color-outline-variant)', tw: 'bg-outline-variant' },
      { name: 'inverse-surface', css: 'var(--color-inverse-surface)', tw: 'bg-inverse-surface' },
      { name: 'inverse-on-surface', css: 'var(--color-inverse-on-surface)', tw: 'bg-inverse-on-surface' },
    ],
  },
  {
    title: 'Status (semantic)',
    swatches: [
      { name: 'status-blue', css: 'var(--color-status-blue)', tw: 'bg-status-blue' },
      { name: 'status-blue-bg', css: 'var(--color-status-blue-bg)', tw: 'bg-status-blue-bg' },
      { name: 'status-emerald', css: 'var(--color-status-emerald)', tw: 'bg-status-emerald' },
      { name: 'status-emerald-bg', css: 'var(--color-status-emerald-bg)', tw: 'bg-status-emerald-bg' },
      { name: 'status-amber', css: 'var(--color-status-amber)', tw: 'bg-status-amber' },
      { name: 'status-amber-bg', css: 'var(--color-status-amber-bg)', tw: 'bg-status-amber-bg' },
      { name: 'status-danger', css: 'var(--color-status-danger)', tw: 'bg-status-danger' },
      { name: 'status-danger-bg', css: 'var(--color-status-danger-bg)', tw: 'bg-status-danger-bg' },
    ],
  },
]

/* ── Typography samples ── */
const typeSamples = [
  { className: 'text-headline-xl', label: 'headline-xl', text: 'NMC Civic Portal' },
  { className: 'text-headline-xl-mobile', label: 'headline-xl-mobile', text: 'NMC Civic Portal' },
  { className: 'text-headline-lg', label: 'headline-lg', text: 'Citizen Requests' },
  { className: 'text-headline-lg-mobile', label: 'headline-lg-mobile', text: 'Good morning, Citizen' },
  { className: 'text-headline-md', label: 'headline-md', text: 'Report a Public Issue' },
  { className: 'text-headline-sm', label: 'headline-sm', text: 'Pothole on Main Road' },
  { className: 'text-body-lg', label: 'body-lg', text: 'NMC will review and dispatch local repair crews within 24-48 business hours.' },
  { className: 'text-body-md', label: 'body-md', text: 'Track, update, or report municipal civic issues to the Nagpur Municipal Corporation.' },
  { className: 'text-body-sm', label: 'body-sm', text: 'Reported Oct 22 • Estimated completion today, 5:00 PM' },
  { className: 'text-label-lg', label: 'label-lg', text: 'Continue to Review' },
  { className: 'text-label-md', label: 'label-md', text: 'Issue Category *' },
  { className: 'text-label-sm', label: 'label-sm', text: 'STEP 1 OF 3' },
]

/* ── Spacing tokens ── */
const spacingTokens = [
  { name: 'space-xs', value: '0.25rem (4px)' },
  { name: 'space-sm', value: '0.5rem (8px)' },
  { name: 'space-md', value: '1rem (16px)' },
  { name: 'space-lg', value: '1.5rem (24px)' },
  { name: 'space-xl', value: '2rem (32px)' },
  { name: 'margin', value: '1rem (16px)' },
  { name: 'margin-tablet', value: '2rem (32px)' },
  { name: 'margin-desktop', value: '3rem (48px)' },
  { name: 'gutter', value: '1rem (16px)' },
  { name: 'gutter-tablet', value: '1.5rem (24px)' },
  { name: 'gutter-desktop', value: '2rem (32px)' },
]

/* ── Border radius tokens ── */
const radiusTokens = [
  { name: 'sm', value: '0.125rem (2px)' },
  { name: 'DEFAULT', value: '0.25rem (4px)' },
  { name: 'md', value: '0.375rem (6px)' },
  { name: 'lg', value: '0.5rem (8px)' },
  { name: 'xl', value: '0.75rem (12px)' },
  { name: 'full', value: '9999px' },
]

/* ── Status badges ── */
const allStatuses = [
  'Submitted', 'Under Review', 'Assigned', 'In Progress',
  'Resolved', 'Closed', 'Reopened', 'Rejected',
]

function Swatch({ name, css }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="w-16 h-16 rounded-lg border border-outline-variant shadow-sm"
        style={{ backgroundColor: css }}
      />
      <span className="text-label-sm text-on-surface-variant text-center leading-tight">
        {name}
      </span>
    </div>
  )
}

export default function Styleguide() {
  return (
    <div className="min-h-screen bg-surface pb-16">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-surface border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-on-primary font-bold text-label-lg">NMC</span>
            </div>
            <div>
              <span className="text-label-sm text-secondary uppercase tracking-wider block">Nagpur Municipal Corporation</span>
              <span className="text-label-md text-on-surface">Design System — Styleguide</span>
            </div>
          </div>
          <span className="text-label-sm text-on-surface-variant">Phase 0</span>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 flex flex-col gap-12">

        {/* ── COLOURS ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Colour Tokens</h2>
          <p className="text-body-sm text-on-surface-variant mb-6">
            Ported from <code className="text-label-sm bg-surface-container px-1 py-0.5 rounded">code.html</code> tailwind-config + DESIGN.md semantic status colours.
          </p>
          <div className="flex flex-col gap-8">
            {colourGroups.map((group) => (
              <div key={group.title}>
                <h3 className="text-label-md text-on-surface mb-3">{group.title}</h3>
                <div className="flex flex-wrap gap-4">
                  {group.swatches.map((s) => (
                    <Swatch key={s.name} name={s.name} css={s.css} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── TYPOGRAPHY ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Typography Scale</h2>
          <p className="text-body-sm text-on-surface-variant mb-6">
            Inter (400 / 600 / 700) — loaded from <code className="text-label-sm bg-surface-container px-1 py-0.5 rounded">@fontsource/inter</code>.
          </p>
          <div className="flex flex-col gap-6 bg-surface-container-lowest rounded-xl p-6 border border-outline-variant">
            {typeSamples.map((t) => (
              <div key={t.label} className="flex flex-col gap-1">
                <span className="text-label-sm text-secondary uppercase tracking-wider">{t.label}</span>
                <span className={t.className + ' text-on-surface'}>{t.text}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-4 bg-surface-container-low rounded-xl">
            <span className="text-label-md text-on-surface block mb-1">Tabular Figures</span>
            <span className="text-body-md text-on-surface tabular-nums">
              NMC-3F9A12BC • ₹64,500.00 • 21.1458° N, 79.0882° E • Oct 25, 2026
            </span>
          </div>
        </section>

        {/* ── SPACING ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Spacing Tokens</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {spacingTokens.map((t) => (
              <div key={t.name} className="flex items-center gap-3 p-3 bg-surface-container-lowest rounded-lg border border-outline-variant">
                <div
                  className="bg-secondary rounded-sm shrink-0"
                  style={{ width: `var(--spacing-${t.name})`, height: '24px' }}
                />
                <div>
                  <span className="text-label-sm text-on-surface block">{t.name}</span>
                  <span className="text-body-sm text-on-surface-variant">{t.value}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── BORDER RADIUS ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Border Radius</h2>
          <div className="flex flex-wrap gap-6">
            {radiusTokens.map((t) => (
              <div key={t.name} className="flex flex-col items-center gap-2">
                <div
                  className="w-16 h-16 bg-secondary"
                  style={{ borderRadius: t.name === 'DEFAULT' ? 'var(--radius-DEFAULT)' : `var(--radius-${t.name})` }}
                />
                <span className="text-label-sm text-on-surface">{t.name}</span>
                <span className="text-body-sm text-on-surface-variant">{t.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── BUTTONS (component preview) ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Button Styles</h2>
          <p className="text-body-sm text-on-surface-variant mb-4">
            Min-height 48px. Primary (black), Secondary (outline), Accent (blue).
          </p>
          <div className="flex flex-wrap gap-4 items-center">
            <button className="h-12 px-6 bg-primary text-on-primary text-label-lg rounded-lg shadow-sm hover:opacity-90 transition-opacity flex items-center gap-2">
              <span className="material-symbols-outlined text-xl">send</span>
              Primary Action
            </button>
            <button className="h-12 px-6 bg-transparent text-on-surface text-label-lg rounded-lg border-2 border-outline-variant hover:bg-surface-container-low transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined text-xl">edit</span>
              Secondary Action
            </button>
            <button className="h-12 px-6 bg-secondary text-on-secondary text-label-lg rounded-lg shadow-sm hover:opacity-90 transition-opacity flex items-center gap-2">
              <span className="material-symbols-outlined text-xl">add_circle</span>
              Accent Action
            </button>
            <button className="h-12 px-6 bg-error text-on-error text-label-lg rounded-lg shadow-sm hover:opacity-90 transition-opacity flex items-center gap-2">
              <span className="material-symbols-outlined text-xl">warning</span>
              Destructive
            </button>
          </div>
        </section>

        {/* ── INPUTS (component preview) ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Form Inputs</h2>
          <p className="text-body-sm text-on-surface-variant mb-4">
            Min-height 48px, 1px border, 16px min text, visible label.
          </p>
          <div className="max-w-md flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-label-md text-on-surface">
                Full Name <span className="text-error">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                className="h-12 px-4 bg-surface-container-lowest text-on-surface text-body-md rounded-lg border border-outline-variant focus:border-secondary focus:outline-none transition-colors"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-label-md text-on-surface">
                Description <span className="text-error">*</span>
              </label>
              <textarea
                placeholder="Describe the issue..."
                rows={3}
                className="px-4 py-3 bg-surface-container-lowest text-on-surface text-body-md rounded-lg border border-outline-variant focus:border-secondary focus:outline-none resize-none transition-colors"
              />
            </div>
          </div>
        </section>

        {/* ── STATUS BADGES ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Status Badges</h2>
          <p className="text-body-sm text-on-surface-variant mb-4">
            Icon + text — never colour alone. Progress bar from 0–100%.
          </p>
          <div className="flex flex-col gap-4">
            {allStatuses.map((status) => {
              const cfg = getStatusConfig(status)
              return (
                <div key={status} className="flex items-center gap-4 p-3 bg-surface-container-lowest rounded-lg border border-outline-variant">
                  {/* Badge */}
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-sm shrink-0"
                    style={{
                      backgroundColor: `var(--color-${cfg.bgClass.replace('bg-', '')})`,
                      color: `var(--color-${cfg.textClass.replace('text-', '')})`,
                    }}
                  >
                    <span className="material-symbols-outlined text-sm">{cfg.icon}</span>
                    {cfg.label}
                  </span>
                  {/* Progress bar */}
                  {cfg.progress !== null ? (
                    <div className="flex-1 flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${cfg.progress}%`,
                            backgroundColor: `var(--color-${cfg.textClass.replace('text-', '')})`,
                          }}
                        />
                      </div>
                      <span className="text-label-sm text-on-surface tabular-nums w-8 text-right">
                        {cfg.progress}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-body-sm text-on-surface-variant">No progress bar</span>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* ── COMPLAINT ID FORMAT ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Complaint ID Format</h2>
          <p className="text-body-sm text-on-surface-variant mb-4">
            <code className="text-label-sm bg-surface-container px-1 py-0.5 rounded">NMC-</code> + last 8 chars of MongoDB <code className="text-label-sm bg-surface-container px-1 py-0.5 rounded">_id</code>, uppercased.
          </p>
          <div className="flex flex-wrap gap-3">
            {['672a1b3f9a12bc45', '507f1f77bcf86cd7', '64d9e8a7c3b2f1e0'].map((id) => (
              <span key={id} className="text-label-md text-on-surface tabular-nums bg-surface-container-low px-3 py-2 rounded-lg border border-outline-variant">
                {formatComplaintId(id)}
              </span>
            ))}
          </div>
        </section>

        {/* ── ICONS SAMPLE ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Material Symbols (sample)</h2>
          <p className="text-body-sm text-on-surface-variant mb-4">
            Loaded via Google Fonts — Outlined variant with variable axis.
          </p>
          <div className="flex flex-wrap gap-4">
            {[
              'report_problem', 'construction', 'wb_incandescent', 'delete',
              'water_drop', 'park', 'more_horiz', 'my_location',
              'check_circle', 'schedule', 'engineering', 'arrow_forward',
              'search', 'tune', 'warning', 'assignment',
            ].map((icon) => (
              <div key={icon} className="flex flex-col items-center gap-1.5 p-3 bg-surface-container-lowest rounded-lg border border-outline-variant min-w-[80px]">
                <span className="material-symbols-outlined text-2xl text-on-surface">{icon}</span>
                <span className="text-label-sm text-on-surface-variant">{icon}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── CARD SAMPLE ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Card Component (preview)</h2>
          <div className="max-w-md">
            <article className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3 border border-outline-variant">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-secondary">
                    <span className="material-symbols-outlined text-lg">construction</span>
                  </div>
                  <div>
                    <span className="text-label-sm text-on-surface-variant uppercase tracking-wider block">
                      {formatComplaintId('672a1b3f9a12bc45')}
                    </span>
                    <span className="text-headline-sm text-on-surface">Pothole on Main Road</span>
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-label-sm shrink-0"
                  style={{
                    backgroundColor: 'var(--color-status-blue-bg)',
                    color: 'var(--color-status-blue)',
                  }}
                >
                  <span className="material-symbols-outlined text-sm">construction</span>
                  In Progress
                </span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-base text-outline">location_on</span>
                <span className="text-body-sm text-on-surface">Near Dharampeth Bus Stop, Nagpur</span>
              </div>
              <div className="flex items-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-base text-outline">domain</span>
                <span className="text-body-sm">Roads & Infrastructure</span>
              </div>
              {/* Progress */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
                  <span>Crew dispatched</span>
                  <span className="font-semibold text-on-surface tabular-nums">70%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                  <div className="h-full bg-secondary rounded-full" style={{ width: '70%' }} />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-label-sm text-outline">Updated 3h ago</span>
                <button className="h-9 px-4 bg-surface-container text-on-surface text-label-md rounded-lg flex items-center gap-1 hover:bg-surface-container-high transition-colors">
                  View Details
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* ── EMERGENCY BANNER ── */}
        <section>
          <h2 className="text-headline-md text-on-surface mb-2">Emergency Banner</h2>
          <div className="max-w-lg">
            <div className="bg-error-container text-on-error-container p-4 rounded-xl flex gap-3 shadow-sm">
              <div className="w-8 h-8 rounded-full bg-error text-on-error flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-lg">warning</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-label-lg font-bold leading-tight">Urgent Civic Hazard?</span>
                <p className="text-body-sm leading-relaxed">
                  For emergencies such as gas leaks, fallen powerlines, or critical public hazards, do not file a web ticket. Call <strong className="font-bold underline">112</strong> or NMC Emergency Helpline at <strong className="font-bold whitespace-nowrap">0712-2567890</strong> immediately.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant py-6">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 text-center">
          <p className="text-body-sm text-on-surface-variant">
            NMC Smart Civic Portal — Design System Styleguide (Phase 0)
          </p>
        </div>
      </footer>
    </div>
  )
}
