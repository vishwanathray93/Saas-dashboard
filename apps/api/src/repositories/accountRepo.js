'use strict';

const { saasClient } = require('../db/prismaClients');
const { initials } = require('./helpers');

const TEAM_GRADIENTS = [
  'linear-gradient(135deg,var(--g2a),var(--g2b))',
  'linear-gradient(135deg,var(--g1a),var(--g1b))',
  'linear-gradient(135deg,var(--lav),var(--g2a))',
  'linear-gradient(135deg,var(--info),var(--g2a))',
];

async function getTeam(tenantId) {
  if (!saasClient) return [];
  const rows = await saasClient.users.findMany({
    where: { tenant_id: tenantId, deleted_at: null },
    orderBy: { created_at: 'asc' },
  });
  return rows.map((u, i) => ({
    name: [u.first_name, u.last_name].filter(Boolean).join(' ') || u.email,
    email: u.email,
    role: u.user_type,
    ini: initials(u.first_name, u.last_name, u.email),
    bg: TEAM_GRADIENTS[i % TEAM_GRADIENTS.length],
  }));
}

async function getProfile(tenantId) {
  if (!saasClient) return null;
  const tenant = await saasClient.tenants.findUnique({ where: { id: tenantId } }).catch(() => null);
  const owner = await saasClient.users.findFirst({
    where: { tenant_id: tenantId, user_type: 'Owner' },
    orderBy: { created_at: 'asc' },
  });
  const key = await saasClient.api_keys.findFirst({
    where: { tenant_id: tenantId },
    orderBy: { created_at: 'asc' },
  });

  const pub = key ? key.api_key : null;
  return {
    company: (tenant && (tenant.company_name || tenant.name)) || 'Your Company',
    owner: owner ? [owner.first_name, owner.last_name].filter(Boolean).join(' ') : '',
    email: owner ? owner.email : '',
    pubKey: pub,
    secKey: pub ? 'sk_live_••••••••••••••' + pub.slice(-4) : null,
  };
}

module.exports = { getTeam, getProfile };
