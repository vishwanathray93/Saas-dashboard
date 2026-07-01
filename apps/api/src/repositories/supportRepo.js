'use strict';

const { saasClient } = require('../db/prismaClients');
const { relativeTime } = require('./helpers');

function statusLabel(s) {
  switch ((s || '').toLowerCase()) {
    case 'open':
      return 'Open';
    case 'inprogress':
    case 'waiting':
      return 'Pending';
    case 'resolved':
    case 'closed':
      return 'Resolved';
    default:
      return 'Open';
  }
}
function priorityLabel(p) {
  switch ((p || '').toLowerCase()) {
    case 'low':
      return 'Low';
    case 'high':
    case 'urgent':
      return 'High';
    default:
      return 'Medium';
  }
}

async function getTickets(tenantId) {
  if (!saasClient) return [];

  const tickets = await saasClient.support_tickets.findMany({
    where: { tenant_id: tenantId },
    orderBy: { updated_at: 'desc' },
  });
  if (!tickets.length) return [];

  const ids = tickets.map((t) => t.id);
  const msgs = await saasClient.support_messages.findMany({
    where: { ticket_id: { in: ids } },
    orderBy: { created_at: 'asc' },
  });
  const senderIds = [...new Set(msgs.map((m) => m.sender_id).filter(Boolean))];
  const users = senderIds.length
    ? await saasClient.users.findMany({ where: { id: { in: senderIds } } })
    : [];
  const userBy = Object.fromEntries(users.map((u) => [u.id, u]));

  const threads = {};
  for (const m of msgs) {
    const u = m.sender_id ? userBy[m.sender_id] : null;
    const who = m.is_internal ? 'staff' : 'client';
    const name = m.is_internal
      ? 'Support'
      : (u && [u.first_name, u.last_name].filter(Boolean).join(' ')) || 'Customer';
    (threads[m.ticket_id] = threads[m.ticket_id] || []).push({ who, name, text: m.message });
  }

  return tickets.map((t) => ({
    id: t.ticket_number || t.id,
    subject: t.subject,
    priority: priorityLabel(t.priority),
    status: statusLabel(t.status),
    updated: relativeTime(t.updated_at),
    thread: threads[t.id] || [],
  }));
}

module.exports = { getTickets };
