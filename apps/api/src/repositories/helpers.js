'use strict';

// "14m ago" style relative time, matching the original dashboard's strings.
function relativeTime(date) {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  const secs = Math.floor((Date.now() - d.getTime()) / 1000);
  if (secs < 60) return 'just now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

// Platform → swatch color + single letter, used for store logos/badges.
const PLATFORM_STYLE = {
  Shopify: { bg: '#95BF47', letter: 'S' },
  BigCommerce: { bg: '#34313F', letter: 'B' },
  WooCommerce: { bg: '#96588A', letter: 'W' },
  Magento: { bg: '#EE672F', letter: 'M' },
  Custom: { bg: '#121214', letter: '</>' },
};
function platformStyle(platform) {
  return PLATFORM_STYLE[platform] || { bg: '#121214', letter: (platform || '?')[0] };
}

function initials(first, last, fallback) {
  const a = (first || '').trim();
  const b = (last || '').trim();
  const ini = (a[0] || '') + (b[0] || '');
  return (ini || (fallback || '?')[0] || '?').toUpperCase();
}

function fmtInt(n) {
  return Number(n || 0).toLocaleString('en-US');
}

module.exports = { relativeTime, platformStyle, initials, fmtInt };
