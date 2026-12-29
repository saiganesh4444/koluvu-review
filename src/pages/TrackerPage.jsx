import React, { useState } from 'react';
import { Plus, LayoutGrid, List, Trash2 } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { TRACKER_STAGES } from '../lib/engine.js';
import { CompanyMonogram } from '../components/BrandMark.jsx';
import { Modal } from '../components/Modal.jsx';

export function TrackerPage({ embedded = false }) {
  const { tracker, moveTrackerItem, removeTrackerItem, addCustomTrackerJob } = useApp();
  const [view, setView] = useState('board');
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ title: '', company: '', city: 'Hyderabad', salaryLabel: '₹5–8 LPA', stage: 'saved' });

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6'}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
        <div><h1 className="font-editorial text-3xl sm:text-4xl">Application tracker</h1><p className="mt-1 text-sm text-ink-secondary">{tracker.length} tracked roles across {TRACKER_STAGES.length} stages.</p></div>
        <div className="flex items-center gap-2">
          <div className="inline-flex bg-surface border border-line rounded-md p-1"><button type="button" onClick={() => setView('board')} className={`min-h-[34px] px-3 rounded text-xs font-medium inline-flex items-center gap-1.5 ${view === 'board' ? 'bg-pine text-white' : 'text-ink-secondary'}`}><LayoutGrid className="w-3.5 h-3.5" />Board</button><button type="button" onClick={() => setView('list')} className={`min-h-[34px] px-3 rounded text-xs font-medium inline-flex items-center gap-1.5 ${view === 'list' ? 'bg-pine text-white' : 'text-ink-secondary'}`}><List className="w-3.5 h-3.5" />List</button></div>
          <button type="button" onClick={() => setAddOpen(true)} className="min-h-[42px] px-4 rounded-md bg-pine text-white text-sm font-medium inline-flex items-center gap-1.5"><Plus className="w-4 h-4" />Add role</button>
        </div>
      </div>

      {view === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {TRACKER_STAGES.map((stage) => {
            const items = tracker.filter((t) => t.stage === stage.id);
            return (
              <div key={stage.id} className="bg-muted/60 border border-line rounded-xl p-3 space-y-3 min-h-[160px]">
                <div className="flex items-center justify-between px-1"><h2 className="text-sm font-semibold">{stage.label}</h2><span className="text-xs text-ink-tertiary font-metric">{items.length}</span></div>
                {items.length === 0 ? <p className="text-xs text-ink-tertiary py-4 text-center">Empty</p> : items.map((item) => (
                  <div key={item.id} className="bg-surface border border-line rounded-md p-3 space-y-2">
                    <div className="flex items-start gap-2.5"><CompanyMonogram name={item.company} size="sm" /><div className="min-w-0"><h3 className="text-xs font-semibold leading-snug">{item.title}</h3><p className="text-[11px] text-ink-secondary">{item.company}</p></div></div>
                    <p className="text-[11px] text-ink-tertiary font-metric">{item.city} · {item.salaryLabel}</p>
                    <div className="flex items-center gap-1.5"><select aria-label={`Stage for ${item.title}`} value={item.stage} onChange={(e) => moveTrackerItem(item.id, e.target.value)} className="flex-1 min-h-[32px] px-2 rounded border border-line bg-canvas text-xs">{TRACKER_STAGES.map((st) => <option key={st.id} value={st.id}>{st.label}</option>)}</select><button type="button" onClick={() => removeTrackerItem(item.id)} aria-label={`Remove ${item.title}`} className="w-8 h-8 rounded flex items-center justify-center text-ink-tertiary hover:text-crimson"><Trash2 className="w-3.5 h-3.5" /></button></div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-xl overflow-x-auto"><table className="w-full text-left text-sm min-w-[640px]"><thead className="border-b border-line bg-canvas text-xs text-ink-secondary"><tr><th className="py-3 px-4">Role</th><th className="py-3 px-4">Company</th><th className="py-3 px-4">City</th><th className="py-3 px-4">Compensation</th><th className="py-3 px-4">Stage</th><th className="py-3 px-4 text-right">Action</th></tr></thead><tbody className="divide-y divide-line">{tracker.map((item) => (<tr key={item.id}><td className="py-3 px-4 font-medium">{item.title}</td><td className="py-3 px-4 text-ink-secondary">{item.company}</td><td className="py-3 px-4 text-ink-secondary">{item.city}</td><td className="py-3 px-4 font-metric text-ink-secondary">{item.salaryLabel}</td><td className="py-3 px-4"><select aria-label={`Stage for ${item.title}`} value={item.stage} onChange={(e) => moveTrackerItem(item.id, e.target.value)} className="min-h-[34px] px-2.5 rounded border border-line bg-canvas text-xs">{TRACKER_STAGES.map((st) => <option key={st.id} value={st.id}>{st.label}</option>)}</select></td><td className="py-3 px-4 text-right"><button type="button" onClick={() => removeTrackerItem(item.id)} className="text-xs text-crimson hover:underline">Remove</button></td></tr>))}</tbody></table></div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Track a new role">
        <form onSubmit={(e) => { e.preventDefault(); addCustomTrackerJob(form); setAddOpen(false); setForm({ title: '', company: '', city: 'Hyderabad', salaryLabel: '₹5–8 LPA', stage: 'saved' }); }} className="space-y-4">
          <div><label htmlFor="trk-title" className="block text-xs font-semibold mb-1">Job title *</label><input id="trk-title" required placeholder="e.g. Junior AI Engineer" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
          <div><label htmlFor="trk-comp" className="block text-xs font-semibold mb-1">Company *</label><input id="trk-comp" required placeholder="e.g. Kaveri Cloud Labs" value={form.company} onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} className="w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label htmlFor="trk-city" className="block text-xs font-semibold mb-1">City</label><input id="trk-city" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
            <div><label htmlFor="trk-sal" className="block text-xs font-semibold mb-1">Compensation (LPA)</label><input id="trk-sal" value={form.salaryLabel} onChange={(e) => setForm((p) => ({ ...p, salaryLabel: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" /></div>
          </div>
          <div><label htmlFor="trk-stg" className="block text-xs font-semibold mb-1">Initial stage</label><select id="trk-stg" value={form.stage} onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm">{TRACKER_STAGES.map((st) => <option key={st.id} value={st.id}>{st.label}</option>)}</select></div>
          <button type="submit" className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-medium">Save role</button>
        </form>
      </Modal>
    </div>
  );
}
