import React, { useState, useMemo } from 'react';
import { Plus, Search, ShieldCheck, Check, Clock, Code2, IndianRupee } from 'lucide-react';

import { calculateSellerPayout } from '../lib/domain.js';
import { Modal } from '../components/Modal.jsx';

const CATEGORIES = ['All', 'AI / ML', 'Portfolio', 'Full-Stack', 'Data Analytics'];

export function Catalog({workspace, image, book, startSelling}) {
  const { marketListings, setMarketListings, marketOrders, setMarketOrders, candidate, showToast } = workspace;
  const [typeTab, setTypeTab] = useState('all');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('popular');
  const [selectedId, setSelectedId] = useState(null);
  const [createOpen, setCreateOpen] = useState(startSelling);

  const [form, setForm] = useState({
    type: 'project',
    title: '',
    category: 'AI / ML',
    priceInr: 1499,
    stack: 'Python, React',
    deliveryDays: 0,
    summary: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = marketListings.filter((item) => {
      if (typeTab !== 'all' && item.type !== typeTab) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (q && !`${item.title} ${item.seller} ${item.college} ${item.stack.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === 'low') list.sort((a, b) => a.priceInr - b.priceInr);
    else if (sort === 'high') list.sort((a, b) => b.priceInr - a.priceInr);
    else if (sort === 'popular') list.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
    return list;
  }, [marketListings, typeTab, category, query, sort]);

  const selected = marketListings.find((x) => x.id === selectedId) || null;
  const payout = calculateSellerPayout(form.priceInr, 0.05);

  const handlePublish = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.seller?.trim() || !form.college?.trim()) return showToast('Enter your name, college and listing title.');
    const newItem = {
      id: `mkt-${Date.now()}`,
      type: form.type,
      title: form.title.trim(),
      category: form.category,
      priceInr: Math.max(199, Number(form.priceInr) || 999),
      seller: form.seller?.trim() || candidate.preferredName || 'Student maker',
      college: form.college?.trim() || candidate.education?.[0]?.institution || 'Student Studio',
      image: form.type === 'service' ? './images/market-studio.jpg' : './images/twinny-vault.jpg',
      stack: form.stack.split(',').map((s) => s.trim()).filter(Boolean),
      deliveryDays: form.type === 'project' ? 0 : Math.max(1, Number(form.deliveryDays) || 3),
      deliverables: ['Source code / live deliverables', 'Architecture README', 'Guided walkthrough session'],
      summary: form.summary.trim() || 'Student-built reference deliverable ready for customization.',
      salesCount: 0,
    };
    setMarketListings((p) => [newItem, ...p]);
    setCreateOpen(false);
    setForm({ type: 'project', title: '', category: 'AI / ML', priceInr: 1499, stack: 'Python, React', deliveryDays: 0, summary: '' });
    setTypeTab('all'); setSort('recent'); setCategory('All'); setQuery('');
    showToast(`Listed "${newItem.title}" on Campus Market`);
  };

  const placeDemoOrder = (item) => {
    setMarketOrders((p) => [{ id: `ord-${Date.now()}`, listingId: item.id, title: item.title, priceInr: item.priceInr, status: 'See Payment Protect', date: new Date().toLocaleDateString('en-IN') }, ...p]);
    setSelectedId(null);
    book(item);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-3xl text-ink">Student marketplace</h2>
          <p className="text-sm text-ink-secondary">Browse reference kits or offer portfolio design and development services on this device.</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap text-sm font-semibold">
          <button type="button" className="min-h-[44px] px-5 rounded-md bg-pine text-white hover:bg-pine-hover inline-flex items-center gap-2" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> Sell your work
          </button>
          <a href="#list" className="text-pine underline">Submit a listing for review</a>
        </div>
      </div>
      <div className="space-y-6">
        {/* Filter bar */}
        <div className="catalog-toolbar flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-line pb-4">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Listing type">
            {[
              { id: 'all', label: `All (${marketListings.length})` },
              { id: 'project', label: 'Project Kits' },
              { id: 'service', label: 'Portfolios & Contracts' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={typeTab === t.id}
                onClick={() => setTypeTab(t.id)}
                className={`min-h-[38px] px-4 rounded-md text-sm font-medium ${typeTab === t.id ? 'bg-obsidian text-moss' : 'bg-surface border border-line text-ink-secondary hover:text-ink'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="catalog-filters flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-surface border border-line rounded-md px-3 min-h-[38px]">
              <Search className="w-3.5 h-3.5 text-ink-tertiary" />
              <input aria-label="Search market" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search listings" className="bg-transparent text-sm focus:outline-none min-w-0 w-full" />
            </div>
            <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-[38px] px-2.5 rounded-md border border-line bg-surface text-xs">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="min-h-[38px] px-2.5 rounded-md border border-line bg-surface text-xs">
              <option value="recent">Newest first</option>
              <option value="popular">Most booked</option>
              <option value="low">Lowest price</option>
              <option value="high">Highest price</option>
            </select>
          </div>
        </div>

        {/* Listings Grid (every card shows real image, stack, transparent INR price) */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className="group bg-surface border border-line hover:border-obsidian rounded-xl overflow-hidden text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-paper flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-obsidian relative media-zoom">
                <img src={image(item.image)} alt={item.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-obsidian/80 backdrop-blur text-[11px] font-medium text-moss border border-white/15">
                  {item.type === 'project' ? 'Reference Kit' : 'Peer Contract'}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-tertiary">
                    <span>{item.category}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{item.deliveryDays === 0 ? 'Instant repo' : `${item.deliveryDays}d delivery`}</span>
                  </div>
                  <h2 className="mt-1.5 text-base font-semibold text-ink group-hover:text-pine leading-snug">{item.title}</h2>
                  <p className="mt-1.5 text-xs text-ink-secondary line-clamp-2 leading-relaxed">{item.summary}</p>
                </div>
                <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink truncate">{item.seller}</p>
                    <p className="text-[11px] text-ink-tertiary truncate">{item.college}</p>
                  </div>
                  <p className="font-metric text-lg font-bold text-ink shrink-0">₹{item.priceInr.toLocaleString('en-IN')}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Escrow Milestone Flow & Academic Integrity Notice */}
        <section id="integrity-note" className="grid lg:grid-cols-2 gap-6 pt-4">
          <div className="bg-surface border border-line rounded-xl p-6 space-y-3">
            <h2 className="font-editorial text-2xl text-ink">How the payment demo works</h2>
            <ol className="space-y-2 text-sm text-ink-secondary list-decimal pl-5">
              <li><strong className="text-ink">Scope &amp; brief:</strong> Buyer submits repo links or resume details upfront.</li>
              <li><strong className="text-ink">Escrow hold:</strong> Mark the deposit and review the staging demo.</li>
              <li><strong className="text-ink">Approve &amp; release:</strong> The example shows a <strong className="text-ink">95% payout</strong> (transparent 5% platform fee).</li>
            </ol>
          </div>
          <div className="bg-pine-tint border border-pine-border rounded-xl p-6 space-y-2">
            <h2 className="font-editorial text-2xl text-pine">Academic integrity pledge</h2>
            <p className="text-sm text-ink leading-relaxed">
              Project kits are sold strictly as <strong>reference codebases, starter architectures, and viva study guides</strong> — never as ghostwritten exam submissions. Portfolio, UI, resume, and deployment contracts are personal professional work.
            </p>
          </div>
        </section>

        {marketOrders.length > 0 && (
          <section className="bg-surface border border-line rounded-xl p-6 space-y-3">
            <h2 className="font-editorial text-2xl text-ink">Your demo bookings ({marketOrders.length})</h2>
            <div className="divide-y divide-line">
              {marketOrders.map((o) => (
                <div key={o.id} className="py-2.5 flex justify-between text-sm">
                  <span className="font-medium">{o.title}</span>
                  <span className="text-xs text-pine font-metric">₹{o.priceInr.toLocaleString('en-IN')} · {o.status}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Listing Detail Modal */}
      <Modal open={Boolean(selected)} onClose={() => setSelectedId(null)} title={selected?.title || 'Listing'} description={selected ? `${selected.seller} · ${selected.college}` : ''} wide>
        {selected && (
          <div className="space-y-5">
            <div className="aspect-[21/9] rounded-lg overflow-hidden border border-line bg-obsidian">
              <img src={image(selected.image)} alt={selected.title} className="w-full h-full object-cover" />
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">{selected.summary}</p>
            <div className="flex flex-wrap gap-1.5">
              {selected.stack.map((s) => (<span key={s} className="px-2.5 py-1 rounded-md bg-canvas border border-line text-xs font-medium inline-flex items-center gap-1"><Code2 className="w-3 h-3 text-pine" />{s}</span>))}
            </div>
            <div>
              <h3 className="text-xs font-semibold text-ink mb-2">Included deliverables</h3>
              <ul className="space-y-1.5 text-sm text-ink-secondary">
                {selected.deliverables.map((d) => (<li key={d} className="flex items-start gap-2"><Check className="w-4 h-4 text-verified shrink-0 mt-0.5" />{d}</li>))}
              </ul>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-line">
              <div>
                <p className="text-xs text-ink-tertiary">Total price (demo booking)</p>
                <p className="font-editorial text-3xl text-ink font-metric">₹{selected.priceInr.toLocaleString('en-IN')}</p>
              </div>
              <button type="button" onClick={() => placeDemoOrder(selected)} className="min-h-[44px] px-6 rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover">
                {selected.type === 'project' ? 'Request reference kit' : 'Book peer contract'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Publish New Listing Drawer */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="List a project or service" description="Publish on this device. Demo fee is 5%. No payment or personal details are sent." variant="drawer">
        <form onSubmit={handlePublish} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold">Seller name<input required maxLength={80} value={form.seller || ''} onChange={e=>setForm({...form,seller:e.target.value})} className="mt-1 w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></label>
              <label className="block text-xs font-semibold">College or city<input required maxLength={120} value={form.college || ''} onChange={e=>setForm({...form,college:e.target.value})} className="mt-1 w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></label>
            </div>
          <div className="grid grid-cols-2 gap-2">
            {[['project', 'B.Tech Project Kit'], ['service', 'Portfolio / Contract']].map(([id, lbl]) => (
              <button key={id} type="button" onClick={() => setForm((p) => ({ ...p, type: id }))} className={`min-h-[42px] rounded-md border text-xs font-semibold ${form.type === id ? 'bg-pine text-white border-pine' : 'bg-canvas border-line'}`}>{lbl}</button>
            ))}
          </div>
          <div><label htmlFor="m-t" className="block text-xs font-semibold mb-1">Listing title</label><input id="m-t" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. RAG Chatbot Starter Kit or React Portfolio Build" className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label htmlFor="m-cat" className="block text-xs font-semibold mb-1">Category</label><select id="m-cat" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm">{CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label htmlFor="m-p" className="block text-xs font-semibold mb-1">Price (INR)</label><input id="m-p" type="number" min="199" step="1" max="10000000" required value={form.priceInr} onChange={(e) => setForm((p) => ({ ...p, priceInr: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm font-metric" /></div>
          </div>
          <div><label htmlFor="m-s" className="block text-xs font-semibold mb-1">Tech stack (comma-separated)</label><input id="m-s" value={form.stack} onChange={(e) => setForm((p) => ({ ...p, stack: e.target.value }))} className="w-full min-h-[40px] px-3 rounded-md border border-line bg-canvas text-sm" /></div>
          {form.type === 'service' && <label className="block text-xs font-semibold">Delivery time in days<input type="number" required min="1" max="365" value={form.deliveryDays || ''} onChange={e=>setForm({...form,deliveryDays:e.target.value})} className="mt-1 w-full min-h-[42px] px-3 rounded-md border border-line bg-canvas text-sm" /></label>}
            <div><label htmlFor="m-d" className="block text-xs font-semibold mb-1">Summary &amp; deliverables</label><textarea id="m-d" rows={3} required value={form.summary} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} className="w-full p-3 rounded-md border border-line bg-canvas text-sm" /></div>
          <div className="p-3.5 rounded-lg bg-canvas border border-line text-xs space-y-1">
            <p className="font-semibold text-ink inline-flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5 text-pine" />Transparent seller payout preview</p>
            <p className="text-ink-secondary">Buyer pays <strong>₹{payout.gross.toLocaleString('en-IN')}</strong> · Fee ({payout.feePercent}%): ₹{payout.fee} · You earn <strong className="text-verified">₹{payout.net.toLocaleString('en-IN')}</strong></p>
          </div>
          <button type="submit" className="w-full min-h-[44px] rounded-md bg-pine text-white text-sm font-semibold hover:bg-pine-hover">Publish listing on this device</button>
        </form>
      </Modal>
    </div>
  );
}
