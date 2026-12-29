import React, { useState, useMemo } from 'react';
import { FileText, Plus, ScanSearch, Trash2, Download, Search, Sparkles, Printer } from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { generateCoverLetter, candidateToResumeText } from '../lib/engine.js';
import { TailorWizardModal } from '../components/WorkspaceModals.jsx';
import { Modal } from '../components/Modal.jsx';

export function ResumesPage() {
  const { resumes, setResumes, candidate, navigate, showToast } = useApp();
  const [tab, setTab] = useState('resume');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [coverRole, setCoverRole] = useState('Junior AI Automation Engineer');
  const [coverCompany, setCoverCompany] = useState('Kaveri Cloud Labs');

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = resumes.filter((r) => r.kind === tab).filter((r) => !q || `${r.title} ${r.targetRole}`.toLowerCase().includes(q));
    if (sortBy === 'ats') list.sort((a, b) => (b.atsScore || 0) - (a.atsScore || 0));
    if (sortBy === 'title') list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [resumes, tab, search, sortBy]);

  const downloadDoc = (item) => {
    const blob = new Blob([item.content || candidateToResumeText(candidate)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${item.title.replace(/[^a-z0-9]+/gi, '_')}.txt`; a.click(); URL.revokeObjectURL(url);
    showToast(`Downloaded ${item.title}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
        <div><h1 className="font-editorial text-3xl sm:text-4xl">Resumes &amp; cover letters</h1><p className="mt-1 text-sm text-ink-secondary">Search, sort, 3-step AI tailoring, cover letters, and printable PDF export.</p></div>
        <div className="flex flex-wrap gap-2"><button type="button" onClick={() => navigate('/ats-resume-checker')} className="min-h-[42px] px-4 rounded-md border border-line bg-surface text-sm font-medium inline-flex items-center gap-1.5"><ScanSearch className="w-4 h-4" />ATS checker</button><button type="button" onClick={() => (tab === 'resume' ? setWizardOpen(true) : setCoverOpen(true))} className="min-h-[42px] px-4 rounded-md bg-pine text-white text-sm font-medium inline-flex items-center gap-1.5"><Plus className="w-4 h-4" />{tab === 'resume' ? 'New resume' : 'New cover letter'}</button></div>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex gap-1" role="tablist"><button type="button" onClick={() => setTab('resume')} className={`min-h-[40px] px-4 rounded-full text-sm font-medium ${tab === 'resume' ? 'bg-obsidian text-moss' : 'text-ink-secondary'}`}>Resumes ({resumes.filter((r) => r.kind === 'resume').length})</button><button type="button" onClick={() => setTab('cover')} className={`min-h-[40px] px-4 rounded-full text-sm font-medium ${tab === 'cover' ? 'bg-obsidian text-moss' : 'text-ink-secondary'}`}>Cover letters ({resumes.filter((r) => r.kind === 'cover').length})</button></div>
        <div className="flex gap-2"><div className="flex items-center gap-2 bg-surface border border-line rounded-md px-2.5 min-h-[38px]"><Search className="w-3.5 h-3.5 text-ink-tertiary" /><input aria-label="Search documents" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="bg-transparent text-xs focus:outline-none w-36" /></div><select aria-label="Sort documents" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="min-h-[38px] px-2.5 rounded-md border border-line bg-surface text-xs"><option value="recent">Last edited</option><option value="ats">Highest ATS</option><option value="title">Title A–Z</option></select></div>
      </div>
      {items.length === 0 ? (
        <div className="bg-surface border border-line rounded-xl p-12 text-center space-y-3"><FileText className="w-7 h-7 text-ink-tertiary mx-auto" /><h2 className="font-editorial text-2xl">{tab === 'resume' ? 'No resumes found' : 'No cover letters yet'}</h2><button type="button" onClick={() => (tab === 'resume' ? setWizardOpen(true) : setCoverOpen(true))} className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-medium">{tab === 'resume' ? 'Create resume' : 'Create cover letter'}</button></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{items.map((item) => (<div key={item.id} className="bg-surface border border-line rounded-xl p-5 flex flex-col justify-between gap-4"><div><div className="flex items-start justify-between"><FileText className="w-5 h-5 text-pine" /><span className="px-2 py-0.5 rounded bg-pine-tint text-pine text-xs font-semibold font-metric">ATS {item.atsScore}</span></div><h2 className="mt-3 text-base font-semibold">{item.title}</h2><p className="mt-1 text-xs text-ink-secondary">{item.targetRole}</p><p className="mt-2 text-xs text-ink-tertiary">Updated {item.updatedAt}</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => setPreviewOpen(true)} className="flex-1 min-h-[38px] rounded-md border border-line bg-canvas text-xs font-medium inline-flex items-center justify-center gap-1.5"><Printer className="w-3.5 h-3.5" />Preview PDF</button><button type="button" onClick={() => downloadDoc(item)} className="min-h-[38px] px-3 rounded-md border border-line bg-canvas text-xs" aria-label={`Export ${item.title}`}><Download className="w-3.5 h-3.5" /></button><button type="button" aria-label={`Delete ${item.title}`} onClick={() => { setResumes((p) => p.filter((r) => r.id !== item.id)); showToast('Document removed'); }} className="w-9 h-9 rounded-md flex items-center justify-center text-ink-tertiary hover:text-crimson"><Trash2 className="w-4 h-4" /></button></div></div>))}</div>
      )}
      <TailorWizardModal open={wizardOpen} onClose={() => setWizardOpen(false)} candidate={candidate} onSaveResume={(doc) => { setResumes((p) => [{ id: `res-${Date.now()}`, updatedAt: 'Dec 28, 2026', ...doc }, ...p]); showToast(`Created "${doc.title}"`); }} />
      <Modal open={coverOpen} onClose={() => setCoverOpen(false)} title="Generate cover letter">
        <form onSubmit={(e) => { e.preventDefault(); setResumes((p) => [{ id: `cov-${Date.now()}`, title: `${coverCompany} — ${coverRole}`, targetRole: coverRole, updatedAt: 'Dec 28, 2026', atsScore: 90, kind: 'cover', content: generateCoverLetter(candidate, coverRole, coverCompany) }, ...p]); setCoverOpen(false); showToast('Cover letter drafted'); }} className="space-y-4">
          <input required value={coverRole} onChange={(e) => setCoverRole(e.target.value)} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
          <input required value={coverCompany} onChange={(e) => setCoverCompany(e.target.value)} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" />
          <button type="submit" className="min-h-[42px] px-5 rounded-md bg-pine text-white text-sm font-medium inline-flex items-center gap-1.5"><Sparkles className="w-4 h-4" />Draft cover letter</button>
        </form>
      </Modal>
      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title="Printable ATS Resume Preview" wide>
        <div className="space-y-4">
          <div className="p-6 rounded-lg border border-line bg-white text-ink space-y-4">
            <div className="border-b border-line pb-3"><h2 className="font-editorial text-3xl">{candidate.fullName}</h2><p className="text-xs text-ink-secondary">{candidate.headline} · {candidate.city}, {candidate.state}, {candidate.country} · {candidate.email}</p></div>
            <p className="text-xs leading-relaxed text-ink-secondary">{candidate.summary}</p>
            <div><h3 className="text-xs font-semibold uppercase tracking-wider text-pine mb-1.5">Experience</h3>{candidate.experiences.map((e) => (<div key={e.id} className="mb-2.5 text-xs"><p className="font-semibold">{e.role} — {e.company}</p><ul className="list-disc pl-4 text-ink-secondary space-y-0.5 mt-0.5">{e.bullets.map((b) => <li key={b}>{b}</li>)}</ul></div>))}</div>
            <div><h3 className="text-xs font-semibold uppercase tracking-wider text-pine mb-1.5">Projects &amp; Certifications</h3><p className="text-xs text-ink-secondary">{candidate.projects.map((p) => p.title).join(' · ')}</p><p className="text-xs text-ink-tertiary mt-1">{candidate.certifications.map((c) => c.title).join(' · ')}</p></div>
          </div>
          <div className="flex justify-end gap-2 no-print"><button type="button" onClick={() => setPreviewOpen(false)} className="min-h-[40px] px-4 rounded-md border border-line text-sm">Close</button><button type="button" onClick={() => window.print()} className="min-h-[40px] px-5 rounded-md bg-pine text-white text-sm font-semibold inline-flex items-center gap-1.5"><Printer className="w-4 h-4" />Print / Save PDF</button></div>
        </div>
      </Modal>
    </div>
  );
}
