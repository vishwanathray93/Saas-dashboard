'use strict';

const { searchClient } = require('../db/prismaClients');

// config.synonyms is global (no tenant_id). Returns enabled synonym pairs.
async function getSynonyms() {
  if (!searchClient) return [];
  const groups = await searchClient.synonym_groups.findMany({ where: { enabled: true } });
  const groupIds = groups.map((g) => g.id);
  if (!groupIds.length) return [];
  const rows = await searchClient.synonyms.findMany({
    where: { group_id: { in: groupIds } },
    orderBy: { term: 'asc' },
    take: 50,
  });
  return rows.map((r) => ({ from: r.term, to: r.synonym }));
}

module.exports = { getSynonyms };
