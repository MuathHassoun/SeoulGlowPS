'use client';
import { useEffect, useState } from 'react';

type Ticket = {
  ticket_id: number;
  user_id?: number;
  full_name?: string;
  email?: string;
  assigned_role?: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  staff_reply: string | null;
  created_at: string;
};

export default function SupportInbox() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [status, setStatus] = useState('Loading support requests…');
  const [saving, setSaving] = useState<number | null>(null);

  const refresh = () => fetch('/api/support').then(async (response) => {
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load requests');
    setTickets(data.tickets ?? []);
    setStatus('');
  }).catch((error) => setStatus(error instanceof Error ? error.message : 'Could not load requests'));

  useEffect(() => { void refresh(); }, []);

  const save = async (ticket: Ticket, nextStatus: Ticket['status']) => {
    setSaving(ticket.ticket_id);
    try {
      const response = await fetch('/api/support', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: ticket.ticket_id, status: nextStatus, reply: replies[ticket.ticket_id] ?? ticket.staff_reply ?? '' }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not update request');
      setStatus('Support request updated.');
      await refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not update request');
    } finally {
      setSaving(null);
    }
  };

  return (
    <section className="space-y-4">
      <header><h2 className="text-xl font-bold">Support inbox</h2><p className="mt-1 text-sm text-muted">Reply to customer requests and track their status.</p></header>
      {status && <p role="status" className="rounded-xl bg-background px-4 py-3 text-sm text-muted">{status}</p>}
      {tickets.length === 0 && !status ? <p className="rounded-2xl border border-dashed border-divider bg-surface px-5 py-12 text-center text-sm text-muted">No support requests yet.</p> : tickets.map((ticket) => (
        <article key={ticket.ticket_id} className="rounded-2xl border border-divider bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Request #{ticket.ticket_id}{ticket.assigned_role ? ` · ${ticket.assigned_role} team` : ''}</p><h3 className="mt-1 font-bold">{ticket.subject}</h3><p className="mt-1 text-xs text-muted">{ticket.full_name || 'Customer'}{ticket.email ? ` · ${ticket.email}` : ''} · {new Date(ticket.created_at).toLocaleString()}</p></div>
            <span className="rounded-full bg-rose-blush/60 px-3 py-1 text-xs font-semibold capitalize">{ticket.status.replace('_', ' ')}</span>
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{ticket.message}</p>
          <label className="mt-4 block text-sm font-medium">Reply<textarea value={replies[ticket.ticket_id] ?? ticket.staff_reply ?? ''} onChange={(event) => setReplies((current) => ({ ...current, [ticket.ticket_id]: event.target.value }))} rows={3} className="mt-1.5 w-full rounded-xl border border-divider bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" /></label>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button type="button" disabled={saving === ticket.ticket_id} onClick={() => void save(ticket, 'in_progress')} className="min-h-10 cursor-pointer rounded-lg border border-divider px-3 text-sm font-medium hover:bg-background disabled:opacity-50">Mark in progress</button>
            <button type="button" disabled={saving === ticket.ticket_id} onClick={() => void save(ticket, 'resolved')} className="min-h-10 cursor-pointer rounded-lg bg-primary px-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">Send reply and resolve</button>
          </div>
        </article>
      ))}
    </section>
  );
}
