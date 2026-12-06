import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, getDoc, deleteDoc } from 'firebase/firestore';

/* ============================================================================
   1. FIREBASE SAFE INITIALIZATION (Fallback to LocalStorage if unconfigured)
============================================================================ */
let app = null;
let auth = null;
let db = null;
let isFirebaseConfigured = false;

const appId = 'moyeora-web-app';

const firebaseConfig = {
  apiKey: "AIzaSyB89IkmyDTzPkWsmUVlhYtbLa-kYUa9Uoo",
  authDomain: "moyeorah-app.firebaseapp.com",
  projectId: "moyeorah-app",
  storageBucket: "moyeorah-app.firebasestorage.app",
  messagingSenderId: "625025261443",
  appId: "1:625025261443:web:dce2b80cd6bff476cea0b6"
};

try {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  isFirebaseConfigured = true;
} catch (err) {
  console.warn('Firebase init skipped; using local mode.', err);
  isFirebaseConfigured = false;
}

/* ============================================================================
   2. INLINE SVG ICONS (React 18/19 Safe — Zero external icon runtime conflicts)
============================================================================ */
const IconBase = ({ className = 'w-4 h-4', children, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    {children}
  </svg>
);

const Sparkles = (p) => (
  <IconBase {...p}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
    <path d="M19 3v4M17 5h4M5 17v4M3 19h4" />
  </IconBase>
);
const ArrowRight = (p) => (
  <IconBase {...p}>
    <path d="M5 12h14M13 5l7 7-7 7" />
  </IconBase>
);
const ChevronLeft = (p) => (
  <IconBase {...p}>
    <path d="M15 18l-6-6 6-6" />
  </IconBase>
);
const ChevronRight = (p) => (
  <IconBase {...p}>
    <path d="M9 18l6-6-6-6" />
  </IconBase>
);
const ChevronDown = (p) => (
  <IconBase {...p}>
    <path d="M6 9l6 6 6-6" />
  </IconBase>
);
const ChevronUp = (p) => (
  <IconBase {...p}>
    <path d="M18 15l-6-6-6 6" />
  </IconBase>
);
const Plus = (p) => (
  <IconBase {...p}>
    <path d="M12 5v14M5 12h14" />
  </IconBase>
);
const Minus = (p) => (
  <IconBase {...p}>
    <path d="M5 12h14" />
  </IconBase>
);
const X = (p) => (
  <IconBase {...p}>
    <path d="M18 6L6 18M6 6l12 12" />
  </IconBase>
);
const Check = (p) => (
  <IconBase {...p}>
    <path d="M20 6L9 17l-5-5" />
  </IconBase>
);
const Trash2 = (p) => (
  <IconBase {...p}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
  </IconBase>
);
const Copy = (p) => (
  <IconBase {...p}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </IconBase>
);
const LinkIcon = (p) => (
  <IconBase {...p}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </IconBase>
);
const QrCodeIcon = (p) => (
  <IconBase {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <path d="M14 14h3v3h-3zM17 17h4v4h-4zM14 20h1M20 14h1" />
  </IconBase>
);
const CalendarIcon = (p) => (
  <IconBase {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </IconBase>
);
const MapPin = (p) => (
  <IconBase {...p}>
    <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
    <circle cx="12" cy="10" r="2.5" />
  </IconBase>
);
const Heart = ({ filled = false, ...p }) => (
  <IconBase {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </IconBase>
);
const ExternalLink = (p) => (
  <IconBase {...p}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <path d="M15 3h6v6M10 14L21 3" />
  </IconBase>
);
const Wallet = (p) => (
  <IconBase {...p}>
    <rect x="2" y="5" width="20" height="14" rx="3" />
    <path d="M16 12h4M2 9h20" />
  </IconBase>
);
const Receipt = (p) => (
  <IconBase {...p}>
    <path d="M4 3v18l2-1.5L8 21l2-1.5L12 21l2-1.5L16 21l2-1.5L20 21V3l-2 1.5L16 3l-2 1.5L12 3 10 4.5 8 3 6 4.5 4 3z" />
    <path d="M8 9h8M8 13h6" />
  </IconBase>
);
const Lock = (p) => (
  <IconBase {...p}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </IconBase>
);
const Unlock = (p) => (
  <IconBase {...p}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
  </IconBase>
);
const RotateCcw = (p) => (
  <IconBase {...p}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </IconBase>
);
const Camera = (p) => (
  <IconBase {...p}>
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </IconBase>
);
const Home = (p) => (
  <IconBase {...p}>
    <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
  </IconBase>
);
const Share2 = (p) => (
  <IconBase {...p}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </IconBase>
);
const Pencil = (p) => (
  <IconBase {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </IconBase>
);
const Download = (p) => (
  <IconBase {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </IconBase>
);

/* ============================================================================
   3. CONSTANTS & PASTEL DESIGN TOKENS
============================================================================ */
const PASTEL_PALETTE = [
  { name: '코랄핑크', bg: '#FFE4E0', border: '#FFB8AD', text: '#C84B39', numBg: '#FF7E6B', numText: '#FFFFFF' },
  { name: '민트그린', bg: '#DCF7F4', border: '#9AE5DD', text: '#0F766E', numBg: '#34BCAE', numText: '#FFFFFF' },
  { name: '라벤더', bg: '#EFE7FF', border: '#D1BCFF', text: '#6D28D9', numBg: '#8B5CF6', numText: '#FFFFFF' },
  { name: '버터옐로우', bg: '#FFF4CE', border: '#FDE08B', text: '#A16207', numBg: '#EAB308', numText: '#FFFFFF' },
  { name: '스카이블루', bg: '#E0F2FE', border: '#93D5FB', text: '#0369A1', numBg: '#38BDF8', numText: '#FFFFFF' },
  { name: '피치오렌지', bg: '#FFEDD5', border: '#FDBA74', text: '#C2410C', numBg: '#FB923C', numText: '#FFFFFF' },
  { name: '라일락로즈', bg: '#FCE7F3', border: '#F9A8D4', text: '#BE185D', numBg: '#EC4899', numText: '#FFFFFF' },
  { name: '세이지리프', bg: '#E4F7E6', border: '#A7E3B1', text: '#15803D', numBg: '#4ADE80', numText: '#14532D' },
  { name: '페리윙클', bg: '#E6ECFF', border: '#B6C6FF', text: '#3730A3', numBg: '#6366F1', numText: '#FFFFFF' },
  { name: '크림모카', bg: '#F4EBE1', border: '#DEC8B1', text: '#78350F', numBg: '#B47B56', numText: '#FFFFFF' },
];

const CALENDAR_RING_PALETTE = [
  { stroke: '#FF7E6B', fill: '#FFF0EB', text: '#E05A47' },
  { stroke: '#2EC4B6', fill: '#E6FAF8', text: '#0F9185' },
  { stroke: '#8B5CF6', fill: '#F3EDFF', text: '#6D28D9' },
  { stroke: '#F59E0B', fill: '#FFF7E0', text: '#B45309' },
];

const PRESET_TIMES = ['오전 11:00', '점심 12:00', '저녁 5:00', '저녁 6:30', '저녁 7:30'];

const KOREAN_DAYS = ['일', '월', '화', '수', '목', '금', '토'];

const VOTE_OPTIONS = [
  { key: 'love', label: '좋아', shortLabel: '좋아', score: 2 },
  { key: 'ok', label: '조정해 볼게', shortLabel: '조정', score: 1 },
  { key: 'no', label: '어려워', shortLabel: '어려워', score: 0 },
];

const STORAGE_KEYS = {
  ROOMS: 'mokkoji_local_rooms_v1',
  MY_MEMBERS: 'mokkoji_my_member_ids_v1',
  RECENT: 'mokkoji_recent_rooms_v1',
};

/* ============================================================================
   4. UTILITY FUNCTIONS (Dates, Codes, Time Formatting, Math, Receipts, Sample)
============================================================================ */
function getPaletteByIndex(idx = 0) {
  const safeIdx = Math.abs(Number(idx) || 0) % PASTEL_PALETTE.length;
  return PASTEL_PALETTE[safeIdx];
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getUpcomingDates(offsets = [1, 2, 3]) {
  const base = new Date();
  return offsets.map((offset) => {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
    return toISODate(dt);
  });
}

function parseISODateLocal(dateStr) {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatDateKR(dateStr) {
  if (!dateStr) return '';
  const dt = parseISODateLocal(dateStr);
  const m = dt.getMonth() + 1;
  const d = dt.getDate();
  const dow = KOREAN_DAYS[dt.getDay()];
  return `${m}/${d}(${dow})`;
}

function getDDayText(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = parseISODateLocal(dateStr);
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'D-DAY';
  if (diff > 0) return `D-${diff}`;
  return `D+${Math.abs(diff)}`;
}

function generateDatesInRange(startStr, endStr, excludeWeekends = false) {
  if (!startStr || !endStr) return [];
  const s = parseISODateLocal(startStr);
  const e = parseISODateLocal(endStr);
  if (s > e) return [];
  const res = [];
  const cur = new Date(s.getTime());
  let guard = 0;
  while (cur <= e && guard < 62) {
    const dow = cur.getDay();
    if (!excludeWeekends || (dow !== 0 && dow !== 6)) {
      res.push(toISODate(cur));
    }
    cur.setDate(cur.getDate() + 1);
    guard += 1;
  }
  return res;
}

/**
 * Converts 4-digit or HH:MM time inputs (e.g. "1830", "18:30", "1200", "0930")
 * into natural Korean labels ("저녁 6:30", "낮 12:00", "오전 9:30").
 */
function normalizeTimeInputKR(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';

  const match = trimmed.match(/^(\d{1,2})\s*[:시]?\s*(\d{2})?$/);
  if (!match) return trimmed;

  let hour = parseInt(match[1], 10);
  let minute = match[2] !== undefined ? parseInt(match[2], 10) : 0;

  if (trimmed.length === 4 && /^\d{4}$/.test(trimmed)) {
    hour = parseInt(trimmed.slice(0, 2), 10);
    minute = parseInt(trimmed.slice(2, 4), 10);
  } else if (trimmed.length === 3 && /^\d{3}$/.test(trimmed)) {
    hour = parseInt(trimmed.slice(0, 1), 10);
    minute = parseInt(trimmed.slice(1, 3), 10);
  }

  if (Number.isNaN(hour) || Number.isNaN(minute) || hour < 0 || hour > 24 || minute < 0 || minute > 59) {
    return trimmed;
  }
  if (hour === 24) hour = 0;

  let period = '오전';
  let displayHour = hour;
  if (hour === 0) {
    period = '밤';
    displayHour = 12;
  } else if (hour < 12) {
    period = '오전';
    displayHour = hour;
  } else if (hour === 12) {
    period = '낮';
    displayHour = 12;
  } else if (hour < 17) {
    period = '오후';
    displayHour = hour - 12;
  } else if (hour < 21) {
    period = '저녁';
    displayHour = hour - 12;
  } else {
    period = '밤';
    displayHour = hour - 12;
  }

  const mm = String(minute).padStart(2, '0');
  return `${period} ${displayHour}:${mm}`;
}

function getTimeSortWeight(timeStr = '') {
  if (!timeStr) return -1;
  const s = String(timeStr);
  const m = s.match(/(\d{1,2})(?::(\d{2}))?/);
  if (!m) return 9999;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2] || '0', 10);
  if ((s.includes('오후') || s.includes('저녁') || s.includes('밤')) && h < 12) {
    h += 12;
  }
  if (s.includes('밤') && h === 12) h = 24;
  return h * 60 + min;
}

function getMonthPrefixYYMM() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return `${yy}${mm}`;
}

async function allocateRoomCode(useCloud, firestoreDb, currentAppId, localRoomsMap) {
  const prefix = getMonthPrefixYYMM();
  const tried = new Set();
  for (let i = 0; i < 60; i += 1) {
    const suffix = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
    const candidate = `${prefix}${suffix}`;
    if (tried.has(candidate)) continue;
    tried.add(candidate);
    if (localRoomsMap && localRoomsMap[candidate]) continue;
    if (useCloud && firestoreDb) {
      try {
        const ref = doc(
          firestoreDb,
          'artifacts',
          currentAppId,
          'public',
          'data',
          'moyeossok_rooms',
          candidate
        );
        const snap = await getDoc(ref);
        if (snap.exists()) continue;
      } catch {
        // Ignore read failure and proceed
      }
    }
    return candidate;
  }
  return `${prefix}${String(Date.now()).slice(-3)}`;
}

function roundTo100(amount) {
  const n = Number(amount) || 0;
  if (n === 0) return 0;
  return Math.round(n / 100) * 100;
}

function formatWon(amount, showSign = false) {
  const n = roundTo100(amount);
  const absStr = Math.abs(n).toLocaleString('ko-KR');
  if (n < 0) return `-${absStr}원`;
  if (showSign && n > 0) return `+${absStr}원`;
  return `${absStr}원`;
}

function parseMapLinkInfo(url) {
  if (!url || !url.trim()) return null;
  let safeUrl = url.trim();
  if (!/^https?:\/\//i.test(safeUrl)) {
    safeUrl = `https://${safeUrl}`;
  }
  const lower = safeUrl.toLowerCase();
  if (lower.includes('naver.me') || lower.includes('map.naver') || lower.includes('naver.com')) {
    return { provider: 'naver', label: '네이버 지도', color: '#03C75A', bg: '#E8FBF0', url: safeUrl };
  }
  if (lower.includes('kakao') || lower.includes('daum')) {
    return { provider: 'daum', label: '다음·카카오맵', color: '#B45309', bg: '#FFF7CC', url: safeUrl };
  }
  return { provider: 'web', label: '지도 보기', color: '#475569', bg: '#F1F5F9', url: safeUrl };
}

/**
 * Calculates per-member shares for a single round (always 100-won unit).
 * Supports excluded members, manually locked amounts (including negative amounts),
 * and evenly distributes the remaining amount across unlocked participants.
 */
function calculateRoundShares(round, memberIds) {
  const totalAmount = roundTo100(round?.amount || 0);
  const excludedSet = new Set(round?.excludedIds || []);
  const manualAmounts = round?.manualAmounts || {};

  const shares = {};
  const activeIds = memberIds.filter((id) => !excludedSet.has(id));
  const lockedIds = [];
  const unlockedIds = [];

  memberIds.forEach((id) => {
    if (excludedSet.has(id)) {
      shares[id] = 0;
    } else if (manualAmounts[id] !== undefined && manualAmounts[id] !== '' && manualAmounts[id] !== null) {
      const val = roundTo100(Number(manualAmounts[id]) || 0);
      shares[id] = val;
      lockedIds.push(id);
    } else {
      unlockedIds.push(id);
    }
  });

  const lockedSum = lockedIds.reduce((acc, id) => acc + (shares[id] || 0), 0);
  const remaining = totalAmount - lockedSum;

  if (unlockedIds.length > 0) {
    const units = Math.round(remaining / 100);
    const sign = units < 0 ? -1 : 1;
    const absUnits = Math.abs(units);
    const baseUnits = Math.floor(absUnits / unlockedIds.length);
    const remUnits = absUnits % unlockedIds.length;

    unlockedIds.forEach((id, idx) => {
      const myUnits = (baseUnits + (idx < remUnits ? 1 : 0)) * sign;
      shares[id] = myUnits * 100;
    });
  }

  const allocatedSum = activeIds.reduce((acc, id) => acc + (shares[id] || 0), 0);
  const diff = allocatedSum - totalAmount;

  return {
    totalAmount,
    shares,
    activeIds,
    lockedIds,
    unlockedIds,
    allocatedSum,
    diff,
  };
}

/**
 * Calculates net balances and minimum-transfer settlement plan across rounds (100-won unit).
 */
function calculateSettlement(rounds, memberIds) {
  const paidBy = {};
  const owedBy = {};
  const perRoundDetails = {};

  memberIds.forEach((id) => {
    paidBy[id] = 0;
    owedBy[id] = 0;
  });

  let totalSpent = 0;

  (rounds || []).forEach((round) => {
    const calc = calculateRoundShares(round, memberIds);
    perRoundDetails[round.id] = calc;
    totalSpent += calc.totalAmount;

    if (round.payerId && paidBy[round.payerId] !== undefined) {
      paidBy[round.payerId] += calc.totalAmount;
    }
    memberIds.forEach((id) => {
      owedBy[id] += calc.shares[id] || 0;
    });
  });

  const net = {};
  const debtors = [];
  const creditors = [];

  memberIds.forEach((id) => {
    const balance = roundTo100((paidBy[id] || 0) - (owedBy[id] || 0));
    net[id] = balance;
    if (balance < 0) {
      debtors.push({ id, amount: Math.abs(balance) });
    } else if (balance > 0) {
      creditors.push({ id, amount: balance });
    }
  });

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let di = 0;
  let ci = 0;
  while (di < debtors.length && ci < creditors.length) {
    const d = debtors[di];
    const c = creditors[ci];
    const send = Math.min(d.amount, c.amount);
    if (send >= 100) {
      transfers.push({
        key: `${d.id}->${c.id}`,
        from: d.id,
        to: c.id,
        amount: roundTo100(send),
      });
    }
    d.amount -= send;
    c.amount -= send;
    if (d.amount < 100) di += 1;
    if (c.amount < 100) ci += 1;
  }

  return {
    totalSpent: roundTo100(totalSpent),
    paidBy,
    owedBy,
    net,
    transfers,
    perRoundDetails,
  };
}

function buildSampleReceiptDataUrl() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="410" viewBox="0 0 320 410">
    <rect width="320" height="410" rx="18" fill="#FFFDF9"/>
    <rect x="16" y="16" width="288" height="378" rx="12" fill="#FFFFFF" stroke="#E5DDD3" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="160" y="54" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#2D3142">제주 흑돼지 애월본점</text>
    <text x="160" y="76" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#94A3B8">제주시 애월읍 해안로 124 · 064-799-0000</text>
    <line x1="36" y1="96" x2="284" y2="96" stroke="#E2E8F0" stroke-width="1.5" stroke-dasharray="4 4"/>
    <text x="40" y="126" font-family="sans-serif" font-size="13" fill="#334155">흑돼지 근고기 2세트</text>
    <text x="280" y="126" text-anchor="end" font-family="sans-serif" font-size="13" font-weight="bold" fill="#2D3142">108,000</text>
    <text x="40" y="154" font-family="sans-serif" font-size="13" fill="#334155">김치찌개 + 공기밥 3</text>
    <text x="280" y="154" text-anchor="end" font-family="sans-serif" font-size="13" font-weight="bold" fill="#2D3142">14,000</text>
    <text x="40" y="182" font-family="sans-serif" font-size="13" fill="#334155">한라산 &amp; 감귤에이드</text>
    <text x="280" y="182" text-anchor="end" font-family="sans-serif" font-size="13" font-weight="bold" fill="#2D3142">8,000</text>
    <line x1="36" y1="208" x2="284" y2="208" stroke="#E2E8F0" stroke-width="1.5"/>
    <text x="40" y="242" font-family="sans-serif" font-size="15" font-weight="bold" fill="#2D3142">합계 금액</text>
    <text x="280" y="242" text-anchor="end" font-family="sans-serif" font-size="18" font-weight="bold" fill="#FF7E6B">130,000원</text>
    <text x="40" y="276" font-family="sans-serif" font-size="11" fill="#64748B">승인번호: 48291044 (신용카드)</text>
    <text x="40" y="296" font-family="sans-serif" font-size="11" fill="#64748B">거래일시: 2026-12-10 19:42</text>
    <rect x="44" y="324" width="232" height="52" rx="10" fill="#F5ECE2"/>
    <text x="160" y="355" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#64748B">모여라 샘플 영수증 🧾</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function compressImageFile(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function buildSampleRoom(code) {
  const [d1, d2, d3, d4] = getUpcomingDates([2, 3, 4, 5]);
  return {
    code,
    title: '제주도 2박 3일 힐링 여행 🍊',
    description: '편한 날짜랑 가고 싶은 맛집 골라주세요~',
    createdAt: Date.now(),
    confirmedSlotId: null,
    confirmedPlaceId: null,
    creatorMemberId: 'm_minji',
    members: {
      m_minji: {
        id: 'm_minji',
        name: '민지',
        order: 0,
        colorIdx: 0,
        bank: '카카오뱅크',
        account: '3333-08-1234567',
      },
      m_jihoon: {
        id: 'm_jihoon',
        name: '지훈',
        order: 1,
        colorIdx: 1,
        bank: '토스뱅크',
        account: '1000-4455-6677',
      },
      m_seoyeon: {
        id: 'm_seoyeon',
        name: '서연',
        order: 2,
        colorIdx: 2,
        bank: '국민은행',
        account: '123402-04-567890',
      },
      m_hyunwoo: {
        id: 'm_hyunwoo',
        name: '현우',
        order: 3,
        colorIdx: 4,
        bank: '신한은행',
        account: '110-321-654321',
      },
    },
    slots: [
      { id: `${d1}|저녁 6:30`, date: d1, time: '저녁 6:30' },
      { id: `${d2}|낮 12:00`, date: d2, time: '낮 12:00' },
      { id: `${d2}|저녁 6:30`, date: d2, time: '저녁 6:30' },
      { id: `${d3}|낮 12:00`, date: d3, time: '낮 12:00' },
      { id: `${d4}|저녁 6:30`, date: d4, time: '저녁 6:30' },
    ],
    votes: {
      [`${d1}|저녁 6:30`]: { m_minji: 'love', m_jihoon: 'ok', m_seoyeon: 'love', m_hyunwoo: 'no' },
      [`${d2}|낮 12:00`]: { m_minji: 'love', m_jihoon: 'love', m_seoyeon: 'love', m_hyunwoo: 'love' },
      [`${d2}|저녁 6:30`]: { m_minji: 'love', m_jihoon: 'love', m_seoyeon: 'ok', m_hyunwoo: 'love' },
      [`${d3}|낮 12:00`]: { m_minji: 'ok', m_jihoon: 'love', m_seoyeon: 'love', m_hyunwoo: 'ok' },
      [`${d4}|저녁 6:30`]: { m_minji: 'love', m_jihoon: 'no', m_seoyeon: 'ok', m_hyunwoo: 'love' },
    },
    places: [
      {
        id: 'p_1',
        name: '애월 흑돼지 숙성 본점',
        memo: '오션뷰 테라스 + 육즙 최고라 예약 필수!',
        mapUrl: 'https://map.naver.com/p/search/애월흑돼지',
        proposerId: 'm_minji',
        votes: ['m_minji', 'm_jihoon', 'm_seoyeon', 'm_hyunwoo'],
      },
      {
        id: 'p_2',
        name: '성산 감귤밭 디저트 카페',
        memo: '감귤 타르트랑 한라봉 에이드 맛집',
        mapUrl: 'https://map.kakao.com/?q=성산감귤카페',
        proposerId: 'm_seoyeon',
        votes: ['m_minji', 'm_seoyeon', 'm_hyunwoo'],
      },
      {
        id: 'p_3',
        name: '협재 딱새우 해물라면',
        memo: '해장하기 딱 좋은 바다 앞 라면집',
        mapUrl: 'https://map.naver.com/p/search/협재해물라면',
        proposerId: 'm_jihoon',
        votes: ['m_jihoon', 'm_minji'],
      },
    ],
    rounds: [
      {
        id: 'r_1',
        title: '1차 흑돼지 저녁',
        amount: 130000,
        payerId: 'm_minji',
        excludedIds: [],
        manualAmounts: { m_hyunwoo: -10000 },
        manualReasons: { m_hyunwoo: '예약금 선결제 차감' },
        receipts: [
          {
            id: 'rcpt_sample_1',
            name: '흑돼지_영수증.svg',
            dataUrl: buildSampleReceiptDataUrl(),
          },
        ],
      },
      {
        id: 'r_2',
        title: '2차 애월 오션뷰 카페',
        amount: 36000,
        payerId: 'm_jihoon',
        excludedIds: ['m_hyunwoo'],
        manualAmounts: {},
        manualReasons: {},
        receipts: [],
      },
      {
        id: 'r_3',
        title: '3차 렌터카 주유비',
        amount: 64000,
        payerId: 'm_minji',
        excludedIds: [],
        manualAmounts: {},
        manualReasons: {},
        receipts: [],
      },
    ],
    settledTransfers: {},
    completedReceivers: {},
  };
}

/* ============================================================================
   5. REUSABLE UI SUB-COMPONENTS
============================================================================ */

/** Pastel Numbered Member Badge (No emoji, clean pastel color + circle number) */
function MemberBadge({ num = 1, name = '', palette, size = 'sm', chip = false, muted = false, checked = false }) {
  const pal = palette || getPaletteByIndex(num - 1);
  const sizeMap = {
    xxs: { circle: 'w-3.5 h-3.5 text-[9px]', text: 'text-[10px]', pad: 'pl-0.5 pr-1.5 py-0.5 gap-1' },
    xs: { circle: 'w-4 h-4 text-[10px]', text: 'text-[11px]', pad: 'pl-1 pr-2 py-0.5 gap-1' },
    sm: { circle: 'w-5 h-5 text-[11px]', text: 'text-xs', pad: 'pl-1 pr-2.5 py-1 gap-1.5' },
    md: { circle: 'w-6 h-6 text-xs', text: 'text-sm', pad: 'pl-1.5 pr-3 py-1 gap-1.5' },
  };
  const sz = sizeMap[size] || sizeMap.sm;

  const chipStyle = muted
    ? { backgroundColor: '#F1F5F9', borderColor: '#CBD5E1', color: '#94A3B8' }
    : { backgroundColor: pal.bg, borderColor: pal.border, color: pal.text };

  const circleStyle = muted
    ? { backgroundColor: '#CBD5E1', color: '#FFFFFF' }
    : { backgroundColor: pal.numBg, color: pal.numText };

  if (chip) {
    return (
      <span
        className={`inline-flex items-center rounded-full border font-bold leading-none select-none ${sz.pad} ${sz.text}`}
        style={chipStyle}
      >
        <span
          className={`inline-flex items-center justify-center rounded-full font-extrabold shrink-0 ${sz.circle}`}
          style={circleStyle}
        >
          {num}
        </span>
        <span className="truncate max-w-[110px]">{name}</span>
        {checked && <span className="font-black ml-0.5">✓</span>}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 font-bold ${sz.text}`}>
      <span
        className={`inline-flex items-center justify-center rounded-full font-extrabold shrink-0 ${sz.circle}`}
        style={circleStyle}
      >
        {num}
      </span>
      {name && <span style={{ color: muted ? '#94A3B8' : '#2D3142' }}>{name}</span>}
    </span>
  );
}

/** Cute Pastel O / △ / X Shape Icons for Schedule Voting */
function VoteShapeIcon({ type, size = 18, active = true }) {
  const s = size;
  if (type === 'love') {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" className="shrink-0">
        <circle
          cx="12"
          cy="12"
          r="9.5"
          fill={active ? '#FFE8E4' : '#F8FAFC'}
          stroke={active ? '#FF7E6B' : '#CBD5E1'}
          strokeWidth="3.2"
        />
      </svg>
    );
  }
  if (type === 'ok') {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" className="shrink-0">
        <path
          d="M12 4.2 L20.6 19.2 Q21.2 20.2 20 20.2 L4 20.2 Q2.8 20.2 3.4 19.2 Z"
          fill={active ? '#FFF4CE' : '#F8FAFC'}
          stroke={active ? '#F59E0B' : '#CBD5E1'}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === 'no') {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" className="shrink-0">
        <path
          d="M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5"
          stroke={active ? '#64748B' : '#CBD5E1'}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <span
      className="inline-block rounded-full border border-dashed border-slate-300 shrink-0"
      style={{ width: s * 0.72, height: s * 0.72 }}
    />
  );
}

/** Mini Date-Picker Calendar for Host Room Creation */
function MiniCalendar({ selectedDates = [], onToggleDate }) {
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = toISODate(new Date());

  const cells = [];
  for (let i = 0; i < firstDow; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(toISODate(new Date(year, month, d)));
  }

  return (
    <div className="bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl p-3 space-y-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
          className="p-1 rounded-lg hover:bg-[#F5ECE2] text-slate-500 transition"
          aria-label="이전 달"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-bold text-[#2D3142]">
          {year}년 {month + 1}월
        </span>
        <button
          type="button"
          onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          className="p-1 rounded-lg hover:bg-[#F5ECE2] text-slate-500 transition"
          aria-label="다음 달"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {KOREAN_DAYS.map((day, idx) => (
          <div
            key={day}
            className={`text-[10px] font-bold ${
              idx === 0 ? 'text-rose-400' : idx === 6 ? 'text-sky-500' : 'text-slate-400'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((dateStr, idx) => {
          if (!dateStr) return <div key={`mc_empty_${idx}`} className="h-8" />;
          const isSelected = selectedDates.includes(dateStr);
          const isToday = dateStr === todayStr;
          const dayNum = Number(dateStr.split('-')[2]);
          const dow = idx % 7;
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onToggleDate && onToggleDate(dateStr)}
              className={`h-8 rounded-xl text-xs font-bold transition ${
                isSelected
                  ? 'bg-[#FF7E6B] text-white shadow-xs scale-[1.03]'
                  : isToday
                  ? 'bg-[#FFF0EB] text-[#FF7E6B] hover:bg-[#FFE2D9]'
                  : dow === 0
                  ? 'text-rose-400 hover:bg-[#F5ECE2]'
                  : dow === 6
                  ? 'text-sky-600 hover:bg-[#F5ECE2]'
                  : 'text-[#2D3142] hover:bg-[#F5ECE2]'
              }`}
            >
              {dayNum}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Deterministic Fallback QR Matrix Builder */
function buildFallbackQrMatrix(value) {
  const N = 21;
  const grid = Array.from({ length: N }, () => Array(N).fill(false));
  const drawFinder = (r0, c0) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = border || inner;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, N - 7);
  drawFinder(N - 7, 0);

  let hash = 2166136261;
  const str = String(value || 'moyeora');
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let r = 0; r < N; r += 1) {
    for (let c = 0; c < N; c += 1) {
      const inFinder =
        (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
      if (!inFinder) {
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        grid[r][c] = ((hash >>> 15) & 1) === 1;
      }
    }
  }
  return grid;
}

/** Downloads a crisp PNG QR card (title + QR + room code) with automatic online/offline fallback */
async function downloadQrCardPng({ url, title, code, tabLabel }) {
  const qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=10&color=2D3142&bgcolor=FFFFFF&data=${encodeURIComponent(
    url || ''
  )}`;

  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 740;
  const ctx = canvas.getContext('2d');

  // Card background
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Inner white card with border
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#EDE3D8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(32, 32, 536, 676, 36);
  ctx.fill();
  ctx.stroke();

  // Header badge
  ctx.fillStyle = '#FFF0EB';
  ctx.beginPath();
  ctx.roundRect(190, 62, 220, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#FF7E6B';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(tabLabel || '모여라 초대 QR', 300, 89);

  // Room title
  ctx.fillStyle = '#2D3142';
  ctx.font = 'bold 28px sans-serif';
  const safeTitle = String(title || '모여라 모임방');
  const displayTitle = safeTitle.length > 18 ? `${safeTitle.slice(0, 17)}…` : safeTitle;
  ctx.fillText(displayTitle, 300, 146);

  // Load QR image with CORS support; fallback to deterministic matrix if offline/blocked
  const qrBoxX = 110;
  const qrBoxY = 178;
  const qrBoxSize = 380;

  const loadedImg = await new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = qrImgSrc;
  });

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#F3EAE0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(qrBoxX - 14, qrBoxY - 14, qrBoxSize + 28, qrBoxSize + 28, 28);
  ctx.fill();
  ctx.stroke();

  if (loadedImg) {
    ctx.drawImage(loadedImg, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);
  } else {
    const matrix = buildFallbackQrMatrix(url);
    const cell = qrBoxSize / matrix.length;
    ctx.fillStyle = '#2D3142';
    matrix.forEach((row, r) => {
      row.forEach((on, c) => {
        if (on) {
          ctx.fillRect(qrBoxX + c * cell, qrBoxY + r * cell, cell + 0.5, cell + 0.5);
        }
      });
    });
  }

  // Room code footer
  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('초대코드', 300, 616);

  ctx.fillStyle = '#FF7E6B';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(String(code || ''), 300, 658);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `모여라_${code || 'QR'}_${tabLabel === '더치페이 QR' ? '정산' : '일정'}_QR.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/** Deterministic Visual QR Code Renderer (with external scannable QR image + crisp SVG fallback) */
function QrCodeSvg({ value, size = 200 }) {
  const [imgError, setImgError] = useState(false);

  // Reset error flag if value changes
  useEffect(() => {
    setImgError(false);
  }, [value]);

  // Use reliable QR image API when online, with clean deterministic SVG fallback if offline
  const qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&color=2D3142&bgcolor=FFFFFF&data=${encodeURIComponent(
    value || ''
  )}`;

  const fallbackMatrix = useMemo(() => buildFallbackQrMatrix(value), [value]);

  if (!imgError) {
    return (
      <div className="inline-flex items-center justify-center bg-white p-2.5 rounded-2xl border border-[#EDE3D8] shadow-xs mx-auto">
        <img
          src={qrImgSrc}
          alt="모여라 초대 QR 코드"
          width={size}
          height={size}
          onError={() => setImgError(true)}
          className="rounded-xl block"
          style={{ width: size, height: size }}
        />
      </div>
    );
  }

  const cell = size / 21;
  return (
    <div className="inline-flex items-center justify-center bg-white p-3 rounded-2xl border border-[#EDE3D8] shadow-xs mx-auto">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect width={size} height={size} fill="#FFFFFF" />
        {fallbackMatrix.map((row, r) =>
          row.map((on, c) =>
            on ? (
              <rect
                key={`${r}_${c}`}
                x={c * cell}
                y={r * cell}
                width={cell + 0.3}
                height={cell + 0.3}
                rx={cell * 0.15}
                fill="#2D3142"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}

/** Schedule Voting Calendar with Clockwise Circular Progress Rings (1 or multiple time slots) */
function VotingCalendar({
  slots = [],
  votes = {},
  totalMembers = 1,
  timeColorMap = {},
  selectedDate,
  onSelectDate,
  confirmedSlotId,
  myMemberId,
  onCycleDateVote,
  activeTimeFilter = 'all',
  onChangeTimeFilter,
}) {
  const [viewMonth, setViewMonth] = useState(() => {
    if (slots.length > 0) {
      const sorted = [...slots].sort((a, b) => a.date.localeCompare(b.date));
      const dt = parseISODateLocal(sorted[0].date);
      return new Date(dt.getFullYear(), dt.getMonth(), 1);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Sync month view when slots change dramatically (e.g. date range applied)
  useEffect(() => {
    if (slots.length > 0) {
      const sorted = [...slots].sort((a, b) => a.date.localeCompare(b.date));
      const first = parseISODateLocal(sorted[0].date);
      const last = parseISODateLocal(sorted[sorted.length - 1].date);
      const viewStart = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
      const viewEnd = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0);
      if (last < viewStart || first > viewEnd) {
        setViewMonth(new Date(first.getFullYear(), first.getMonth(), 1));
      }
    }
  }, [slots.length]);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = toISODate(new Date());

  const slotsByDate = useMemo(() => {
    const map = {};
    slots.forEach((slot) => {
      if (!map[slot.date]) map[slot.date] = [];
      const slotVotes = votes[slot.id] || {};
      const loveCount = Object.values(slotVotes).filter((v) => v === 'love').length;
      const denom = Math.max(1, totalMembers);
      map[slot.date].push({
        ...slot,
        loveCount,
        totalMembers: denom,
        ratio: Math.min(1, loveCount / denom),
        isConfirmed: confirmedSlotId === slot.id,
      });
    });
    Object.keys(map).forEach((d) => {
      map[d].sort((a, b) => getTimeSortWeight(a.time) - getTimeSortWeight(b.time));
    });
    return map;
  }, [slots, votes, totalMembers, confirmedSlotId]);

  const uniqueTimeLegend = useMemo(() => {
    const seen = new Set();
    const list = [];
    slots.forEach((s) => {
      if (s.time && !seen.has(s.time)) {
        seen.add(s.time);
        list.push({
          time: s.time,
          pal: timeColorMap[s.time] || CALENDAR_RING_PALETTE[0],
        });
      }
    });
    return list.sort((a, b) => getTimeSortWeight(a.time) - getTimeSortWeight(b.time));
  }, [slots, timeColorMap]);

  const isTimeFiltered =
    activeTimeFilter !== 'all' &&
    uniqueTimeLegend.some((item) => item.time === activeTimeFilter);

  const cells = [];
  for (let i = 0; i < firstDow; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(toISODate(new Date(year, month, d)));
  }

  return (
    <div className="space-y-2.5">
      {/* Month Header + Legend */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
          className="p-1.5 rounded-xl hover:bg-[#F5ECE2] text-slate-500 transition"
          aria-label="이전 달"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <div className="font-bold text-sm text-[#2D3142]">
            {year}년 {month + 1}월
          </div>
          {uniqueTimeLegend.length === 1 && (
            <div className="flex items-center justify-center gap-2.5 mt-0.5 flex-wrap">
              {uniqueTimeLegend.map((item) => (
                <span
                  key={item.time}
                  className="inline-flex items-center gap-1 text-[10px] font-bold"
                  style={{ color: item.pal.text }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border-2 inline-block"
                    style={{ borderColor: item.pal.stroke, backgroundColor: item.pal.fill }}
                  />
                  {item.time}
                </span>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          className="p-1.5 rounded-xl hover:bg-[#F5ECE2] text-slate-500 transition"
          aria-label="다음 달"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Time Selector Chips when 2+ time slots exist */}
      {uniqueTimeLegend.length >= 2 && (
        <div className="bg-[#FFFDF9] border border-[#F3EAE0] rounded-2xl p-2.5 space-y-1.5">
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onChangeTimeFilter && onChangeTimeFilter('all')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition active:scale-95 ${
                !isTimeFiltered
                  ? 'bg-[#2D3142] border-[#2D3142] text-white shadow-xs'
                  : 'bg-white border-[#EDE3D8] text-slate-500 hover:bg-[#F5ECE2]'
              }`}
            >
              전체
            </button>
            {uniqueTimeLegend.map((item) => {
              const active = activeTimeFilter === item.time;
              return (
                <button
                  key={item.time}
                  type="button"
                  onClick={() => onChangeTimeFilter && onChangeTimeFilter(item.time)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 transition active:scale-95 ${
                    active ? 'shadow-xs scale-[1.03]' : 'hover:opacity-90'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: item.pal.stroke,
                          borderColor: item.pal.stroke,
                          color: '#FFFFFF',
                        }
                      : {
                          backgroundColor: item.pal.fill,
                          borderColor: item.pal.stroke,
                          color: item.pal.text,
                        }
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full inline-block shrink-0"
                    style={{ backgroundColor: active ? '#FFFFFF' : item.pal.stroke }}
                  />
                  {item.time}
                </button>
              );
            })}
          </div>
          <div className="text-center text-[10px] font-semibold text-slate-500">
            {isTimeFiltered ? (
              <span>
                🎯{' '}
                <strong
                  style={{
                    color: (timeColorMap[activeTimeFilter] || CALENDAR_RING_PALETTE[0]).text,
                  }}
                >
                  {activeTimeFilter}
                </strong>{' '}
                시간대만 달력에서 터치해 투표 중이에요!
              </span>
            ) : (
              <span>
                💡 시간대를 선택하면 해당 시간만 따로 터치 투표할 수 있어요 (전체 선택 시 일괄 변경)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Day-of-week header */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {KOREAN_DAYS.map((day, idx) => (
          <div
            key={day}
            className={`text-[11px] font-bold py-0.5 ${
              idx === 0 ? 'text-rose-400' : idx === 6 ? 'text-sky-500' : 'text-slate-400'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Date Cells with Clockwise SVG Circular Rings */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((dateStr, idx) => {
          if (!dateStr) return <div key={`c_empty_${idx}`} className="h-14" />;
          const daySlots = slotsByDate[dateStr] || [];
          const targetSlots = isTimeFiltered
            ? daySlots.filter((s) => s.time === activeTimeFilter)
            : daySlots;
          const isCandidate = targetSlots.length > 0;
          const hasOtherTimeOnly = !isCandidate && daySlots.length > 0;
          const isSelected = selectedDate === dateStr;
          const isToday = dateStr === todayStr;
          const dayNum = Number(dateStr.split('-')[2]);
          const dow = idx % 7;
          const hasConfirmed = targetSlots.some((s) => s.isConfirmed);

          // Current user's vote(s) for this date (respecting activeTimeFilter)
          const myDayVotes = myMemberId
            ? targetSlots.map((s) => (votes[s.id] ? votes[s.id][myMemberId] || null : null))
            : [];
          const nonNullVotes = myDayVotes.filter(Boolean);
          const allSameVote =
            nonNullVotes.length > 0 &&
            nonNullVotes.length === targetSlots.length &&
            nonNullVotes.every((v) => v === nonNullVotes[0]);

          const tooltipText = isCandidate
            ? `${formatDateKR(dateStr)} · 터치해서 투표 변경 · ${targetSlots
                .map((s) =>
                  s.time
                    ? `${s.time} 좋아 ${s.loveCount}/${s.totalMembers}명`
                    : `좋아 ${s.loveCount}/${s.totalMembers}명`
                )
                .join(' / ')}`
            : hasOtherTimeOnly
            ? `${formatDateKR(dateStr)}에는 ${activeTimeFilter} 후보가 없어요`
            : `${formatDateKR(dateStr)}`;

          // Up to 3 concentric rings for multiple time slots on the same day
          const ringSlots = targetSlots.slice(0, 3);
          const ringRadii = ringSlots.length === 1 ? [21.5] : ringSlots.length === 2 ? [23, 18.2] : [23.5, 19.5, 15.5];
          const ringStrokeWidths = ringSlots.length === 1 ? [3.2] : ringSlots.length === 2 ? [2.8, 2.5] : [2.2, 2.1, 2.0];

          return (
            <button
              key={dateStr}
              type="button"
              title={tooltipText}
              onClick={() => {
                if (isCandidate && onCycleDateVote) {
                  onCycleDateVote(dateStr, targetSlots);
                }
              }}
              className={`relative h-14 rounded-2xl flex flex-col items-center justify-center transition select-none ${
                hasConfirmed
                  ? 'bg-[#DDF5FF] border border-[#4ECDC4] ring-1 ring-[#4ECDC4] cursor-pointer active:scale-95'
                  : isSelected
                  ? 'bg-[#D6ECFF] ring-2 ring-[#38BDF8] cursor-pointer active:scale-95'
                  : isCandidate
                  ? 'bg-[#E8F4FF] hover:bg-[#D8ECFF] border border-[#CBE4FF] cursor-pointer active:scale-95'
                  : hasOtherTimeOnly
                  ? 'bg-[#F8FAFC] border border-dashed border-slate-200 opacity-55 cursor-default'
                  : 'opacity-45 cursor-default'
              }`}
            >
              {isCandidate && (
                <svg
                  className="absolute inset-0 w-full h-full max-w-[54px] max-h-[54px] m-auto pointer-events-none"
                  viewBox="0 0 54 54"
                >
                  {ringSlots.map((slot, rIdx) => {
                    const r = ringRadii[rIdx];
                    const sw = ringStrokeWidths[rIdx];
                    const circ = 2 * Math.PI * r;
                    const dashOffset = circ * (1 - slot.ratio);
                    const pal = slot.time
                      ? timeColorMap[slot.time] || CALENDAR_RING_PALETTE[rIdx % CALENDAR_RING_PALETTE.length]
                      : CALENDAR_RING_PALETTE[0];
                    return (
                      <g key={slot.id}>
                        {/* Background track ring */}
                        <circle
                          cx="27"
                          cy="27"
                          r={r}
                          fill="none"
                          stroke="#CBE0F5"
                          strokeWidth={sw}
                        />
                        {/* Clockwise progress arc starting from 12 o'clock (-90deg) */}
                        {slot.ratio > 0 && (
                          <circle
                            cx="27"
                            cy="27"
                            r={r}
                            fill="none"
                            stroke={pal.stroke}
                            strokeWidth={sw}
                            strokeLinecap="round"
                            strokeDasharray={circ}
                            strokeDashoffset={dashOffset}
                            transform="rotate(-90 27 27)"
                            style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}

              <span
                className={`relative z-10 text-xs font-extrabold leading-none ${
                  isCandidate
                    ? dow === 0
                      ? 'text-rose-500'
                      : dow === 6
                      ? 'text-sky-700'
                      : 'text-[#1E3A5F]'
                    : isToday
                    ? 'text-[#FF7E6B]'
                    : 'text-slate-400'
                }`}
              >
                {dayNum}
              </span>

              {/* My Vote Shape Icon right underneath the date number */}
              {isCandidate && nonNullVotes.length > 0 && (
                <span className="relative z-10 mt-0.5 flex items-center justify-center gap-0.5 leading-none">
                  {allSameVote || targetSlots.length === 1 ? (
                    <VoteShapeIcon type={nonNullVotes[0]} size={11} active />
                  ) : (
                    myDayVotes.slice(0, 3).map((v, vIdx) =>
                      v ? (
                        <VoteShapeIcon key={`${dateStr}_v_${vIdx}`} type={v} size={9} active />
                      ) : (
                        <span
                          key={`${dateStr}_v_${vIdx}`}
                          className="w-2 h-2 rounded-full border border-dashed border-sky-300 inline-block"
                        />
                      )
                    )
                  )}
                </span>
              )}

              {hasConfirmed && (
                <span className="absolute top-0.5 right-0.5 text-[9px] leading-none">👑</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected date filter chip */}
      {selectedDate && (
        <div className="flex items-center justify-between bg-[#FFF0EB] border border-[#FFD6CC] rounded-xl px-3 py-1.5 text-xs">
          <span className="font-bold text-[#C84B39]">
            📌 {formatDateKR(selectedDate)} 일정만 모아보는 중
          </span>
          <button
            type="button"
            onClick={() => onSelectDate(null)}
            className="text-[11px] font-bold text-[#FF7E6B] underline"
          >
            전체 날짜 보기
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   6. MAIN APPLICATION COMPONENT — 모여라 (Moyeora)
============================================================================ */
export default function App() {
  // Auth & Sync State
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [useCloud, setUseCloud] = useState(false);

  // Local Persistence State
  const [localRooms, setLocalRooms] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ROOMS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [myMemberIds, setMyMemberIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MY_MEMBERS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [recentRooms, setRecentRooms] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECENT);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Current Room & Navigation State
  const [currentRoomCode, setCurrentRoomCode] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('room') ? decodeURIComponent(params.get('room')).trim() : '';
    } catch {
      return '';
    }
  });
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('tab');
      return t === 'place' || t === 'settlement' ? t : 'schedule';
    } catch {
      return 'schedule';
    }
  });
  const [cloudRoomData, setCloudRoomData] = useState(null);
  const [roomNotFound, setRoomNotFound] = useState(false);

  // Toast State
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const showToast = (msg, icon = '✨') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, icon });
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  // Home Screen Form State
  const [homeMenuOpen, setHomeMenuOpen] = useState(null); // null | 'host' | 'guest'
  const [createMode, setCreateMode] = useState('full'); // 'full' | 'settlement'
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [createTitle, setCreateTitle] = useState('');
  const [createDesc, setCreateDesc] = useState('');
  const [createHostName, setCreateHostName] = useState('');
  const [createDates, setCreateDates] = useState(() => getUpcomingDates([2, 3]));
  const [createDateOnly, setCreateDateOnly] = useState(false);
  const [createTimes, setCreateTimes] = useState(['저녁 5:00', '저녁 6:30']);
  const [customTimeInput, setCustomTimeInput] = useState('');
  const [createFirstPlace, setCreateFirstPlace] = useState('');
  const [createPreMembers, setCreatePreMembers] = useState([]);
  const [preMemberInput, setPreMemberInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [joinedAsGuest, setJoinedAsGuest] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return Boolean(params.get('room'));
    } catch {
      return false;
    }
  });
  const [showHostRecovery, setShowHostRecovery] = useState(false);
  const [guestNameInput, setGuestNameInput] = useState('');
  const [guestColorIdx, setGuestColorIdx] = useState(1);
  const [guestBankInput, setGuestBankInput] = useState('');
  const [guestAccountInput, setGuestAccountInput] = useState('');

  // QR Scanner Modal State (for 식구로 모임 참가하기 -> QR로 시작하기)
  const [showQrScannerModal, setShowQrScannerModal] = useState(false);
  const [qrScanInput, setQrScanInput] = useState('');
  const [qrCameraStatus, setQrCameraStatus] = useState('idle'); // 'idle' | 'scanning' | 'unsupported' | 'error'
  const qrVideoRef = useRef(null);
  const qrStreamRef = useRef(null);
  const qrScanTimerRef = useRef(null);

  // Schedule Tab State
  const [expandedSlotId, setExpandedSlotId] = useState(null);
  const [showSlotVoteList, setShowSlotVoteList] = useState(false);
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [newSlotDate, setNewSlotDate] = useState(() => getUpcomingDates([4])[0]);
  const [newSlotTime, setNewSlotTime] = useState('');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(null);
  const [calendarTimeFilter, setCalendarTimeFilter] = useState('all');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showTopSlots, setShowTopSlots] = useState(false);
  const [showDateRangeSettings, setShowDateRangeSettings] = useState(false);
  const [dateOnlyMode, setDateOnlyMode] = useState(true);
  const [rangeStartDate, setRangeStartDate] = useState(() => getUpcomingDates([1])[0]);
  const [rangeEndDate, setRangeEndDate] = useState(() => getUpcomingDates([7])[0]);
  const [excludeWeekends, setExcludeWeekends] = useState(true);
  const [rangeSlotTimes, setRangeSlotTimes] = useState(['저녁 5:00']);

  // Place Tab State
  const [showAddPlaceForm, setShowAddPlaceForm] = useState(false);
  const [newPlaceName, setNewPlaceName] = useState('');
  const [newPlaceMemo, setNewPlaceMemo] = useState('');
  const [newPlaceMapUrl, setNewPlaceMapUrl] = useState('');

  // Settlement Tab State
  const [expandedRoundIds, setExpandedRoundIds] = useState({});
  const [individualSummaryRoundIds, setIndividualSummaryRoundIds] = useState({});
  const [roundExtraMemberInputs, setRoundExtraMemberInputs] = useState({});
  const [previewReceipt, setPreviewReceipt] = useState(null);

  // Modals State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileColorIdx, setProfileColorIdx] = useState(0);
  const [profileBank, setProfileBank] = useState('');
  const [profileAccount, setProfileAccount] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrTargetTab, setQrTargetTab] = useState('schedule');
  const [isDownloadingQr, setIsDownloadingQr] = useState(false);

  // Room Title Inline Edit State
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editingTitleValue, setEditingTitleValue] = useState('');

  // Web App (PWA) Install Prompt State
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [showInstallGuideModal, setShowInstallGuideModal] = useState(false);
  const [isStandaloneApp, setIsStandaloneApp] = useState(false);

  // Saved Room Delete Confirmation Modal State
  const [deleteTargetRoom, setDeleteTargetRoom] = useState(null);
  const [isDeletingRoom, setIsDeletingRoom] = useState(false);

  // Persist Local State to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(localRooms));
    } catch {
      // Ignore storage quota errors
    }
  }, [localRooms]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MY_MEMBERS, JSON.stringify(myMemberIds));
    } catch {
      // Ignore storage errors
    }
  }, [myMemberIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentRooms));
    } catch {
      // Ignore storage errors
    }
  }, [recentRooms]);

  // Web App (PWA) Setup: Favicon, Mobile Meta, Manifest & Install Prompt
  useEffect(() => {
    try {
      const standalone =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        window.navigator?.standalone === true;
      setIsStandaloneApp(Boolean(standalone));

      const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#FF7E6B"/><rect x="12" y="16" width="40" height="36" rx="8" fill="#FFFDF9"/><rect x="12" y="16" width="40" height="12" rx="6" fill="#2D3142"/><circle cx="22" cy="14" r="3.5" fill="#FFE4E0"/><circle cx="42" cy="14" r="3.5" fill="#FFE4E0"/><circle cx="25" cy="39" r="5" fill="none" stroke="#FF7E6B" stroke-width="3.5"/><path d="M38 34l6 10h-12z" fill="#4ECDC4"/></svg>`;
      const iconHref = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(faviconSvg)}`;

      const upsertLink = (rel, href) => {
        let el = document.querySelector(`link[rel="${rel}"]`);
        if (!el) {
          el = document.createElement('link');
          el.rel = rel;
          document.head.appendChild(el);
        }
        el.href = href;
      };
      upsertLink('icon', iconHref);
      upsertLink('apple-touch-icon', iconHref);

      const upsertMeta = (name, content) => {
        let el = document.querySelector(`meta[name="${name}"]`);
        if (!el) {
          el = document.createElement('meta');
          el.name = name;
          document.head.appendChild(el);
        }
        el.content = content;
      };
      upsertMeta('theme-color', '#FFFDF9');
      upsertMeta('apple-mobile-web-app-capable', 'yes');
      upsertMeta('apple-mobile-web-app-status-bar-style', 'default');
      upsertMeta('apple-mobile-web-app-title', '모여라');

      const manifestObj = {
        name: '모여라 - 약속부터 정산까지 한 번에!',
        short_name: '모여라',
        description: '앱 설치 없이 링크 하나로 일정 투표, 장소 투표, 무한 차수 더치페이 정산까지!',
        start_url: window.location.pathname || '/',
        display: 'standalone',
        background_color: '#FFFDF9',
        theme_color: '#FF7E6B',
        icons: [
          { src: iconHref, sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
          { src: iconHref, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      };
      const manifestBlob = new Blob([JSON.stringify(manifestObj)], {
        type: 'application/manifest+json',
      });
      const manifestUrl = URL.createObjectURL(manifestBlob);
      upsertLink('manifest', manifestUrl);

      const onBeforeInstallPrompt = (e) => {
        e.preventDefault();
        setDeferredInstallPrompt(e);
      };
      const onAppInstalled = () => {
        setDeferredInstallPrompt(null);
        setIsStandaloneApp(true);
        showToast('모여라가 홈 화면에 설치되었어요! 🎉', '📱');
      };
      window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.addEventListener('appinstalled', onAppInstalled);

      return () => {
        window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
        window.removeEventListener('appinstalled', onAppInstalled);
        URL.revokeObjectURL(manifestUrl);
      };
    } catch {
      // Safe fallback in sandboxed preview environments
    }
  }, []);

  // Browser URL & Back/Forward Synchronization for Web App Experience
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (currentRoomCode) {
        url.searchParams.set('room', currentRoomCode);
        if (activeTab === 'settlement' || activeTab === 'place') {
          url.searchParams.set('tab', activeTab);
        } else {
          url.searchParams.delete('tab');
        }
      } else {
        url.searchParams.delete('room');
        url.searchParams.delete('tab');
      }
      if (url.toString() !== window.location.href) {
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      // Ignore in sandboxed iframes
    }
  }, [currentRoomCode, activeTab]);

  useEffect(() => {
    const onPopState = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const r = params.get('room');
        const t = params.get('tab');
        setCurrentRoomCode(r ? decodeURIComponent(r).trim() : '');
        setActiveTab(t === 'place' || t === 'settlement' ? t : 'schedule');
      } catch {
        // Ignore
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Firebase Auth Initialization (Custom Token priority -> Anonymous fallback)
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      setUseCloud(false);
      return;
    }
    let unsub = () => {};
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Firebase auth failed, falling back to local mode.', err);
        setUseCloud(false);
        setAuthReady(true);
      }
    };
    try {
      initAuth();
      unsub = onAuthStateChanged(auth, (user) => {
        if (user) {
          setUseCloud(true);
          setAuthReady(true);
        }
      });
    } catch (err) {
      console.warn('Auth setup failed, using local mode.', err);
      setUseCloud(false);
      setAuthReady(true);
    }
    return () => unsub();
  }, []);

  // Sync Room Data (Cloud or Local)
  useEffect(() => {
    if (!currentRoomCode) {
      setCloudRoomData(null);
      setRoomNotFound(false);
      return;
    }
    if (useCloud && db) {
      const roomRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'moyeossok_rooms',
        currentRoomCode
      );
      const unsub = onSnapshot(
        roomRef,
        (snap) => {
          if (snap.exists()) {
            setCloudRoomData(snap.data());
            setRoomNotFound(false);
          } else {
            setCloudRoomData(null);
            setRoomNotFound(true);
          }
        },
        (err) => {
          console.warn('Firestore snapshot error:', err);
          if (localRooms[currentRoomCode]) {
            setCloudRoomData(localRooms[currentRoomCode]);
            setRoomNotFound(false);
          }
        }
      );
      return () => unsub();
    } else {
      setRoomNotFound(!localRooms[currentRoomCode]);
    }
  }, [currentRoomCode, useCloud, localRooms]);

  const roomData = useCloud ? (roomNotFound ? null : cloudRoomData || localRooms[currentRoomCode] || null) : localRooms[currentRoomCode] || null;

  // Dynamic browser tab title
  useEffect(() => {
    try {
      document.title =
        currentRoomCode && roomData?.title
          ? `${roomData.title} | 모여라`
          : '모여라 - 약속부터 정산까지 한 번에!';
    } catch {
      // Ignore
    }
  }, [currentRoomCode, roomData?.title]);

  const handleInstallWebApp = async () => {
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setDeferredInstallPrompt(null);
          return;
        }
      } catch {
        // Fall back to guide modal
      }
    }
    setShowInstallGuideModal(true);
  };

  // Derived Member List & Pastel Meta (deterministic sort so Firestore map key reordering never shuffles member order)
  const memberList = useMemo(() => {
    if (!roomData?.members) return [];
    const creatorId = roomData.creatorMemberId;
    const sampleOrder = {
      m_minji: 0,
      m_jihoon: 1,
      m_seoyeon: 2,
      m_hyunwoo: 3,
    };
    const extractTs = (id = '') => {
      const m = String(id).match(/(\d{10,})/);
      return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
    };

    return Object.values(roomData.members).sort((a, b) => {
      const aHasOrder = typeof a.order === 'number';
      const bHasOrder = typeof b.order === 'number';
      if (aHasOrder && bHasOrder && a.order !== b.order) {
        return a.order - b.order;
      }
      if (a.id === creatorId && b.id !== creatorId) return -1;
      if (b.id === creatorId && a.id !== creatorId) return 1;

      const aSample = sampleOrder[a.id];
      const bSample = sampleOrder[b.id];
      if (aSample !== undefined && bSample !== undefined && aSample !== bSample) {
        return aSample - bSample;
      }

      if (aHasOrder !== bHasOrder) return aHasOrder ? -1 : 1;

      const aTs = extractTs(a.id);
      const bTs = extractTs(b.id);
      if (aTs !== bTs) return aTs - bTs;

      return String(a.id).localeCompare(String(b.id));
    });
  }, [roomData?.members, roomData?.creatorMemberId]);

  const memberMetaMap = useMemo(() => {
    const map = {};
    memberList.forEach((m, idx) => {
      map[m.id] = {
        num: idx + 1,
        palette: getPaletteByIndex(m.colorIdx !== undefined ? m.colorIdx : idx),
      };
    });
    return map;
  }, [memberList]);

  const myMemberId = currentRoomCode ? myMemberIds[currentRoomCode] : null;
  const myMember = roomData?.members?.[myMemberId] || null;
  const isHost = Boolean(
    myMember && roomData?.creatorMemberId && myMember.id === roomData.creatorMemberId
  );

  // 모임장에게는 기본 세팅(기간으로 날짜 정하기)을 열어두고, 참여자에게는 드롭다운으로 숨김
  useEffect(() => {
    setShowDateRangeSettings(isHost);
  }, [isHost, currentRoomCode]);

  // 방이 바뀔 때 제목 수정 모드 초기화
  useEffect(() => {
    setIsEditingTitle(false);
    setEditingTitleValue('');
  }, [currentRoomCode]);

  // 입장한 방과 내 접속 정보(이름·ID·모임장 여부)를 자동으로 기억하여 홈의 '기존 모임 다시 들어가기'에 반영
  useEffect(() => {
    if (!currentRoomCode || !roomData || !myMember) return;
    const computedIsHost = Boolean(
      roomData.creatorMemberId && myMember.id === roomData.creatorMemberId
    );
    const computedDefaultTab =
      (roomData.slots || []).length === 0 && (roomData.rounds || []).length > 0
        ? 'settlement'
        : 'schedule';

    setRecentRooms((prev) => {
      const existing = prev.find((r) => r.code === currentRoomCode);
      if (
        existing &&
        existing.title === (roomData.title || currentRoomCode) &&
        existing.memberId === myMember.id &&
        existing.memberName === myMember.name &&
        Boolean(existing.isHost) === computedIsHost &&
        existing.defaultTab === computedDefaultTab
      ) {
        return prev;
      }
      const nextItem = {
        ...(existing || {}),
        code: currentRoomCode,
        title: roomData.title || currentRoomCode,
        memberId: myMember.id,
        memberName: myMember.name,
        isHost: computedIsHost,
        defaultTab: computedDefaultTab,
        visitedAt: Date.now(),
      };
      const filtered = prev.filter((r) => r.code !== currentRoomCode);
      return [nextItem, ...filtered].slice(0, 20);
    });
  }, [
    currentRoomCode,
    roomData?.title,
    roomData?.creatorMemberId,
    roomData?.slots?.length,
    roomData?.rounds?.length,
    myMember?.id,
    myMember?.name,
  ]);

  // 선택한 시간대가 삭제되거나 방이 바뀌면 달력 시간대 필터를 '전체'로 자동 초기화
  useEffect(() => {
    if (calendarTimeFilter === 'all') return;
    const stillExists = (roomData?.slots || []).some((s) => s.time === calendarTimeFilter);
    if (!stillExists) {
      setCalendarTimeFilter('all');
    }
  }, [roomData?.slots, calendarTimeFilter, currentRoomCode]);

  // Reset guest entry fields when entering a room without selected member
  useEffect(() => {
    if (roomData && currentRoomCode && !myMember) {
      setGuestNameInput('');
      setGuestColorIdx(memberList.length % PASTEL_PALETTE.length);
      setGuestBankInput('');
      setGuestAccountInput('');
      setShowHostRecovery(false);
    }
  }, [roomData?.code, currentRoomCode, Boolean(myMember)]);

  // Stop QR camera cleanly when modal closes or unmounts
  const stopQrCamera = () => {
    if (qrScanTimerRef.current) {
      clearInterval(qrScanTimerRef.current);
      qrScanTimerRef.current = null;
    }
    if (qrStreamRef.current) {
      qrStreamRef.current.getTracks().forEach((t) => t.stop());
      qrStreamRef.current = null;
    }
    setQrCameraStatus('idle');
  };

  useEffect(() => {
    if (!showQrScannerModal) {
      stopQrCamera();
      return;
    }
    let cancelled = false;
    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setQrCameraStatus('unsupported');
        return;
      }
      try {
        setQrCameraStatus('scanning');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        qrStreamRef.current = stream;
        if (qrVideoRef.current) {
          qrVideoRef.current.srcObject = stream;
          await qrVideoRef.current.play().catch(() => {});
        }
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          qrScanTimerRef.current = setInterval(async () => {
            if (!qrVideoRef.current || qrVideoRef.current.readyState < 2) return;
            try {
              const codes = await detector.detect(qrVideoRef.current);
              if (codes && codes.length > 0 && codes[0].rawValue) {
                stopQrCamera();
                handleParseAndJoinGuest(codes[0].rawValue);
              }
            } catch {
              // Ignore single-frame detection errors
            }
          }, 450);
        }
      } catch {
        if (!cancelled) setQrCameraStatus('error');
      }
    };
    startCamera();
    return () => {
      cancelled = true;
      stopQrCamera();
    };
  }, [showQrScannerModal]);

  // Update Room Helper (immediate local state + cloud sync)
  const updateRoom = async (patch) => {
    if (!currentRoomCode || !roomData) return;
    const updated = { ...roomData, ...patch };
    setLocalRooms((prev) => ({ ...prev, [currentRoomCode]: updated }));
    if (useCloud && db) {
      setCloudRoomData(updated);
      try {
        const roomRef = doc(
          db,
          'artifacts',
          appId,
          'public',
          'data',
          'moyeossok_rooms',
          currentRoomCode
        );
        // Full document write (without merge: true) so deleted nested keys such as reset votes are properly removed
        await setDoc(roomRef, JSON.parse(JSON.stringify(updated)));
      } catch (err) {
        console.warn('Cloud room update failed (saved locally):', err);
      }
    }
  };

  const recordRecentRoom = (code, title, extra = {}) => {
    if (!code) return;
    setRecentRooms((prev) => {
      const existing = prev.find((r) => r.code === code) || {};
      const nextItem = {
        ...existing,
        code,
        title: title || existing.title || code,
        memberId: extra.memberId !== undefined ? extra.memberId : existing.memberId || '',
        memberName: extra.memberName !== undefined ? extra.memberName : existing.memberName || '',
        isHost: extra.isHost !== undefined ? Boolean(extra.isHost) : Boolean(existing.isHost),
        defaultTab: extra.defaultTab || existing.defaultTab || 'schedule',
        visitedAt: Date.now(),
      };
      const filtered = prev.filter((r) => r.code !== code);
      return [nextItem, ...filtered].slice(0, 20);
    });
  };

  const handleReenterSavedRoom = (saved) => {
    if (!saved?.code) return;
    const rememberedId = myMemberIds[saved.code] || saved.memberId;
    if (rememberedId) {
      setMyMemberIds((prev) =>
        prev[saved.code] === rememberedId ? prev : { ...prev, [saved.code]: rememberedId }
      );
    }
    setJoinedAsGuest(false);
    setActiveTab(saved.defaultTab || 'schedule');
    setCurrentRoomCode(saved.code);
  };

  const handleConfirmDeleteSavedRoom = async () => {
    if (!deleteTargetRoom || isDeletingRoom) return;
    const { code, title, isHost: targetIsHost } = deleteTargetRoom;
    setIsDeletingRoom(true);
    try {
      if (targetIsHost) {
        if (useCloud && db) {
          const roomRef = doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'moyeossok_rooms',
            code
          );
          await deleteDoc(roomRef);
        }
        setLocalRooms((prev) => {
          const next = { ...prev };
          delete next[code];
          return next;
        });
        setMyMemberIds((prev) => {
          const next = { ...prev };
          delete next[code];
          return next;
        });
        setRecentRooms((prev) => prev.filter((r) => r.code !== code));
        if (currentRoomCode === code) {
          setCurrentRoomCode('');
        }
        showToast(`'${title || code}' 모임이 완전히 삭제되었어요.`, '🗑️');
      } else {
        setRecentRooms((prev) => prev.filter((r) => r.code !== code));
        showToast(`'${title || code}'을(를) 내 목록에서 지웠어요.`, '🧹');
      }
      setDeleteTargetRoom(null);
    } catch (err) {
      console.error('Delete room failed:', err);
      showToast('모임 삭제에 실패했어요. 잠시 후 다시 시도해 주세요.', '⚠️');
    } finally {
      setIsDeletingRoom(false);
    }
  };

  const buildRoomUrl = (code, tab = 'schedule') => {
    try {
      const url = new URL(window.location.href);
      url.search = '';
      url.searchParams.set('room', code);
      if (tab === 'settlement') {
        url.searchParams.set('tab', 'settlement');
      }
      return url.toString();
    } catch {
      return `?room=${encodeURIComponent(code)}${tab === 'settlement' ? '&tab=settlement' : ''}`;
    }
  };

  const copyText = async (text, successMsg = '복사되었어요!', icon = '📋') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg, icon);
    } catch {
      showToast('복사에 실패했어요. 직접 선택해 복사해 주세요.', '⚠️');
    }
  };

  const handleStartEditTitle = () => {
    setEditingTitleValue(roomData?.title || '');
    setIsEditingTitle(true);
  };

  const handleSaveRoomTitle = async (e) => {
    if (e) e.preventDefault();
    const trimmed = editingTitleValue.trim();
    if (!trimmed) {
      showToast('모임 이름을 입력해 주세요!', '✏️');
      return;
    }
    if (trimmed !== roomData?.title) {
      await updateRoom({ title: trimmed });
      if (currentRoomCode) recordRecentRoom(currentRoomCode, trimmed);
      showToast('모임 이름이 변경되었어요!', '✏️');
    }
    setIsEditingTitle(false);
  };

  const handleDownloadQr = async () => {
    if (!currentRoomCode || isDownloadingQr) return;
    setIsDownloadingQr(true);
    try {
      await downloadQrCardPng({
        url: buildRoomUrl(currentRoomCode, qrTargetTab),
        title: roomData?.title || '모여라 모임방',
        code: currentRoomCode,
        tabLabel: qrTargetTab === 'settlement' ? '더치페이 QR' : '일정투표 QR',
      });
      showToast('QR 이미지가 저장되었어요!', '📥');
    } catch (err) {
      console.error(err);
      showToast('QR 이미지 저장에 실패했어요.', '⚠️');
    } finally {
      setIsDownloadingQr(false);
    }
  };

  /* ==========================================================================
     HOME HANDLERS
  ========================================================================== */
  const handleToggleCreateDate = (dateStr) => {
    setCreateDates((prev) =>
      prev.includes(dateStr)
        ? prev.filter((d) => d !== dateStr)
        : [...prev, dateStr].sort()
    );
  };

  const handleToggleCreateTime = (time) => {
    setCreateTimes((prev) =>
      prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time]
    );
  };

  const handleAddCustomTime = () => {
    const formatted = normalizeTimeInputKR(customTimeInput);
    if (!formatted) return;
    if (!createTimes.includes(formatted)) {
      setCreateTimes((prev) => [...prev, formatted]);
    }
    setCustomTimeInput('');
  };

  const handleAddPreMembers = () => {
    const tokens = preMemberInput
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    setCreatePreMembers((prev) => Array.from(new Set([...prev, ...tokens])));
    setPreMemberInput('');
  };

  const handleRemovePreMember = (name) => {
    setCreatePreMembers((prev) => prev.filter((n) => n !== name));
  };

  const handleParseAndJoinGuest = (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      showToast('초대코드 또는 QR 링크를 입력해 주세요!', '🔑');
      return;
    }
    let code = trimmed;
    let targetTab = 'schedule';
    try {
      if (trimmed.includes('room=')) {
        const parsedUrl = new URL(
          /^https?:\/\//i.test(trimmed) ? trimmed : `https://moyeora.app/${trimmed.replace(/^\?/, '?')}`
        );
        const roomParam = parsedUrl.searchParams.get('room');
        const tabParam = parsedUrl.searchParams.get('tab');
        if (roomParam) code = decodeURIComponent(roomParam).trim();
        if (tabParam === 'settlement' || tabParam === 'place') targetTab = tabParam;
      }
    } catch {
      const m = trimmed.match(/room=([^&]+)/i);
      if (m) code = decodeURIComponent(m[1]).trim();
      if (trimmed.includes('tab=settlement')) targetTab = 'settlement';
    }

    // 이미 이 기기에서 입장한 기록이 있으면 처음 입장한 이름으로 자동 접속 (타인 전환 방지)
    const savedEntry = recentRooms.find((r) => r.code === code);
    const rememberedId = myMemberIds[code] || savedEntry?.memberId;
    if (rememberedId && !myMemberIds[code]) {
      setMyMemberIds((prev) => ({ ...prev, [code]: rememberedId }));
    }
    setJoinedAsGuest(!rememberedId);
    setShowQrScannerModal(false);
    setQrScanInput('');
    setJoinCodeInput('');
    setActiveTab(targetTab);
    setCurrentRoomCode(code);
  };

  const handleJoinByCode = (e) => {
    e.preventDefault();
    handleParseAndJoinGuest(joinCodeInput);
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!createTitle.trim()) {
      showToast('모임 이름을 입력해 주세요!', '✏️');
      return;
    }
    const isDutchOnly = createMode === 'settlement';
    if (!isDutchOnly && (createDates.length === 0 || (!createDateOnly && createTimes.length === 0))) {
      showToast(
        createDateOnly
          ? '후보 날짜를 1일 이상 선택해 주세요!'
          : '후보 날짜와 시간대를 1개 이상 선택해 주세요!',
        '📅'
      );
      return;
    }

    setIsCreating(true);
    try {
      const code = await allocateRoomCode(useCloud, db, appId, localRooms);
      const slots = [];
      if (!isDutchOnly) {
        createDates.forEach((date) => {
          if (createDateOnly) {
            slots.push({ id: `${date}|`, date, time: '' });
          } else {
            createTimes.forEach((time) => {
              slots.push({ id: `${date}|${time}`, date, time });
            });
          }
        });
      }

      // 모임장 이름은 비워두면 기본값 '모임장'으로 등록하여 링크로 들어오는 모든 참가자가 참여자로 입장하도록 보장
      const hostNameTrimmed = createHostName.trim() || '모임장';
      const nowTs = Date.now();
      const initialMembers = {};
      const hostMemberId = `m_host_${nowTs}`;
      initialMembers[hostMemberId] = {
        id: hostMemberId,
        name: hostNameTrimmed,
        order: 0,
        colorIdx: 0,
        bank: '',
        account: '',
      };

      const places =
        !isDutchOnly && createFirstPlace.trim()
          ? [
              {
                id: `place_${nowTs}`,
                name: createFirstPlace.trim(),
                memo: '모임장 추천 장소',
                mapUrl: '',
                proposerId: hostMemberId,
                votes: [hostMemberId],
              },
            ]
          : [];

      const pendingTokens = preMemberInput
        .split(/[,\n]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const mergedPreNames = Array.from(new Set([...createPreMembers, ...pendingTokens])).filter(
        (n) => n !== hostNameTrimmed
      );
      mergedPreNames.forEach((name, idx) => {
        const mid = `m_pre_${nowTs}_${idx}`;
        initialMembers[mid] = {
          id: mid,
          name,
          order: 1 + idx,
          colorIdx: (1 + idx) % PASTEL_PALETTE.length,
          bank: '',
          account: '',
        };
      });

      const firstRoundId = `round_${nowTs}`;
      const newRoom = {
        code,
        title: createTitle.trim(),
        description:
          createDesc.trim() ||
          (isDutchOnly
            ? '차수별 결제 금액을 입력하고 간편하게 더치페이해요!'
            : '참여자들과 편한 날짜와 장소를 골라보아요!'),
        createdAt: nowTs,
        confirmedSlotId: null,
        confirmedPlaceId: null,
        creatorMemberId: hostMemberId,
        members: initialMembers,
        slots,
        votes: {},
        places,
        rounds: [
          {
            id: firstRoundId,
            title: isDutchOnly ? '1차' : '1차 모임',
            amount: 0,
            payerId: hostMemberId,
            excludedIds: [],
            manualAmounts: {},
            manualReasons: {},
            receipts: [],
          },
        ],
        settledTransfers: {},
        completedReceivers: {},
      };

      setLocalRooms((prev) => ({ ...prev, [code]: newRoom }));
      if (useCloud && db) {
        const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'moyeossok_rooms', code);
        await setDoc(roomRef, newRoom);
      }

      setJoinedAsGuest(false);
      setMyMemberIds((prev) => ({ ...prev, [code]: hostMemberId }));
      setCreateTitle('');
      setCreateDesc('');
      setCreateHostName('');
      setCreateFirstPlace('');
      setCreatePreMembers([]);
      setPreMemberInput('');
      setHomeMenuOpen(null);
      recordRecentRoom(code, newRoom.title, {
        memberId: hostMemberId,
        memberName: hostNameTrimmed,
        isHost: true,
        defaultTab: isDutchOnly ? 'settlement' : 'schedule',
      });
      setCurrentRoomCode(code);
      setActiveTab(isDutchOnly ? 'settlement' : 'schedule');
      if (isDutchOnly) {
        setExpandedRoundIds({ [firstRoundId]: true });
      }
      showToast(
        isDutchOnly
          ? `더치페이 전용 모임이 열렸어요! (코드: ${code}) 💸`
          : `새 모임이 열렸어요! ${hostNameTrimmed}님(모임장)으로 입장합니다 🎉`,
        isDutchOnly ? '💸' : '✨'
      );
    } catch (err) {
      console.error(err);
      showToast('모임 생성에 실패했어요', '⚠️');
    } finally {
      setIsCreating(false);
    }
  };

  const handleOpenSampleRoom = async () => {
    setIsCreating(true);
    try {
      const code = `${getMonthPrefixYYMM()}샘플`;
      const existing = localRooms[code];
      const sample = existing || buildSampleRoom(code);
      if (!existing) {
        setLocalRooms((prev) => ({ ...prev, [code]: sample }));
        if (useCloud && db) {
          try {
            const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'moyeossok_rooms', code);
            await setDoc(roomRef, sample);
          } catch {
            // Local fallback is fine
          }
        }
      }
      setJoinedAsGuest(false);
      setMyMemberIds((prev) => ({ ...prev, [code]: prev[code] || 'm_minji' }));
      const sampleMyId = myMemberIds[code] || 'm_minji';
      const sampleMember = sample.members?.[sampleMyId];
      recordRecentRoom(code, sample.title, {
        memberId: sampleMyId,
        memberName: sampleMember?.name || '민지',
        isHost: sample.creatorMemberId === sampleMyId,
        defaultTab: 'schedule',
      });
      setCurrentRoomCode(code);
      setActiveTab('schedule');
      showToast('체험용 제주 여행 샘플 모임에 입장했어요! (① 민지 · 모임장)', '🍊');
    } catch (err) {
      console.error(err);
      showToast('샘플 모임을 여는 데 실패했어요', '⚠️');
    } finally {
      setIsCreating(false);
    }
  };

  /* ==========================================================================
     MEMBER PROFILE & SWITCHING HANDLERS
  ========================================================================== */
  const openEditProfileModal = () => {
    if (myMember) {
      setProfileName(myMember.name || '');
      setProfileColorIdx(
        myMember.colorIdx !== undefined ? myMember.colorIdx : 0
      );
      setProfileBank(myMember.bank || '');
      setProfileAccount(myMember.account || '');
    } else {
      setProfileName('');
      setProfileColorIdx(memberList.length % PASTEL_PALETTE.length);
      setProfileBank('');
      setProfileAccount('');
    }
    setShowProfileModal(true);
  };

  // Switch directly to an existing member without overwriting any room data!
  const handleSelectExistingMember = (member, targetTabOverride = null) => {
    if (!currentRoomCode || !member?.id) return;
    setMyMemberIds((prev) => ({ ...prev, [currentRoomCode]: member.id }));
    setShowProfileModal(false);
    if (targetTabOverride) setActiveTab(targetTabOverride);
    const roleLabel = roomData?.creatorMemberId === member.id ? '모임장' : '참여자';
    showToast(`${member.name}님(${roleLabel})으로 입장했어요!`, '🔄');
  };

  // New guest entry from the dedicated 참여자 입장 화면 (Always enters as 참여자, never becomes 모임장)
  const handleGuestJoinNew = async (e, targetTabOverride = null) => {
    if (e) e.preventDefault();
    const trimmedName = guestNameInput.trim();
    if (!trimmedName) {
      showToast('참여자 이름을 입력해 주세요!', '✏️');
      return;
    }
    const id = `m_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const nextOrder =
      memberList.reduce(
        (max, m, idx) => Math.max(max, typeof m.order === 'number' ? m.order : idx),
        -1
      ) + 1;
    const nextMember = {
      id,
      name: trimmedName,
      order: nextOrder,
      colorIdx: guestColorIdx,
      bank: guestBankInput.trim(),
      account: guestAccountInput.trim(),
    };
    const nextMembers = { ...(roomData?.members || {}), [id]: nextMember };
    await updateRoom({ members: nextMembers });
    setMyMemberIds((prev) => ({ ...prev, [currentRoomCode]: id }));
    if (targetTabOverride) setActiveTab(targetTabOverride);
    showToast(`${trimmedName}님, 참여자로 환영해요! 🎉`, '✨');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const trimmedName = profileName.trim();
    if (!trimmedName) {
      showToast('이름을 입력해 주세요!', '✏️');
      return;
    }

    const isUpdatingMe = Boolean(myMember);
    const id = isUpdatingMe ? myMember.id : `m_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const nextOrder =
      memberList.reduce(
        (max, m, idx) => Math.max(max, typeof m.order === 'number' ? m.order : idx),
        -1
      ) + 1;
    const existingIdx = isUpdatingMe
      ? memberList.findIndex((m) => m.id === myMember.id)
      : -1;
    const nextMember = {
      ...(isUpdatingMe ? myMember : {}),
      id,
      name: trimmedName,
      order: isUpdatingMe
        ? typeof myMember.order === 'number'
          ? myMember.order
          : existingIdx >= 0
          ? existingIdx
          : nextOrder
        : nextOrder,
      colorIdx: profileColorIdx,
      bank: profileBank.trim(),
      account: profileAccount.trim(),
    };

    const nextMembers = { ...(roomData?.members || {}), [id]: nextMember };
    const patch = { members: nextMembers };

    // 링크/참여자로 입장한 사람은 절대 모임장이 되지 않도록 보호
    if (!roomData?.creatorMemberId && !joinedAsGuest) {
      patch.creatorMemberId = id;
      if (roomData?.rounds?.length > 0 && !roomData.rounds[0].payerId) {
        patch.rounds = roomData.rounds.map((r, idx) =>
          idx === 0 ? { ...r, payerId: id } : r
        );
      }
    }

    await updateRoom(patch);
    setMyMemberIds((prev) => ({ ...prev, [currentRoomCode]: id }));
    setShowProfileModal(false);
    showToast(isUpdatingMe ? '프로필이 저장되었어요!' : `${trimmedName}님, 모여라에 오신 걸 환영해요! 🎉`, '✨');
  };

  /* ==========================================================================
     SCHEDULE TAB COMPUTATIONS & HANDLERS
  ========================================================================== */
  const timeColorMap = useMemo(() => {
    const map = {};
    const uniqueTimes = [];
    (roomData?.slots || []).forEach((s) => {
      if (s.time && !uniqueTimes.includes(s.time)) {
        uniqueTimes.push(s.time);
      }
    });
    uniqueTimes
      .sort((a, b) => getTimeSortWeight(a) - getTimeSortWeight(b))
      .forEach((t, idx) => {
        map[t] = CALENDAR_RING_PALETTE[idx % CALENDAR_RING_PALETTE.length];
      });
    return map;
  }, [roomData?.slots]);

  const sortedSlots = useMemo(() => {
    return [...(roomData?.slots || [])].sort((a, b) => {
      const cmp = a.date.localeCompare(b.date);
      if (cmp !== 0) return cmp;
      return getTimeSortWeight(a.time) - getTimeSortWeight(b.time);
    });
  }, [roomData?.slots]);

  const rankedSlots = useMemo(() => {
    const votesObj = roomData?.votes || {};
    return sortedSlots
      .map((slot) => {
        const sVotes = votesObj[slot.id] || {};
        let love = 0;
        let ok = 0;
        let no = 0;
        Object.values(sVotes).forEach((v) => {
          if (v === 'love') love += 1;
          else if (v === 'ok') ok += 1;
          else if (v === 'no') no += 1;
        });
        const score = love * 2 + ok;
        return { ...slot, love, ok, no, score, voters: sVotes };
      })
      .sort((a, b) => b.score - a.score || b.love - a.love || a.date.localeCompare(b.date));
  }, [sortedSlots, roomData?.votes]);

  const visibleSlots = useMemo(() => {
    if (!selectedCalendarDate) return sortedSlots;
    return sortedSlots.filter((s) => s.date === selectedCalendarDate);
  }, [sortedSlots, selectedCalendarDate]);

  const rangeDatesList = useMemo(
    () => generateDatesInRange(rangeStartDate, rangeEndDate, excludeWeekends),
    [rangeStartDate, rangeEndDate, excludeWeekends]
  );

  const handleVoteSlot = async (slotId, choice) => {
    if (!myMember) {
      setShowProfileModal(true);
      return;
    }
    const prevVotes = roomData?.votes || {};
    const slotVotes = { ...(prevVotes[slotId] || {}) };
    if (!choice || slotVotes[myMember.id] === choice) {
      delete slotVotes[myMember.id];
    } else {
      slotVotes[myMember.id] = choice;
    }
    await updateRoom({ votes: { ...prevVotes, [slotId]: slotVotes } });
  };

  // Cycle a date's vote directly from the calendar cell: null -> love(O) -> ok(△) -> no(X) -> null
  const handleCycleDateVote = async (dateStr, daySlots) => {
    if (!myMember) {
      setShowProfileModal(true);
      return;
    }
    if (!daySlots || daySlots.length === 0) return;
    const prevVotes = roomData?.votes || {};
    const order = [null, 'love', 'ok', 'no'];
    const currentChoice = prevVotes[daySlots[0].id]?.[myMember.id] || null;
    const nextChoice = order[(order.indexOf(currentChoice) + 1) % order.length];

    const nextVotes = { ...prevVotes };
    daySlots.forEach((slot) => {
      const slotVotes = { ...(nextVotes[slot.id] || {}) };
      if (nextChoice === null) {
        delete slotVotes[myMember.id];
      } else {
        slotVotes[myMember.id] = nextChoice;
      }
      nextVotes[slot.id] = slotVotes;
    });
    await updateRoom({ votes: nextVotes });
  };

  // Bulk vote for all candidate slots (or currently selected calendar time filter)
  const handleBulkVote = async (choice) => {
    if (!myMember) {
      setShowProfileModal(true);
      return;
    }
    const isFiltered =
      calendarTimeFilter !== 'all' &&
      sortedSlots.some((s) => s.time === calendarTimeFilter);
    const targetSlots = isFiltered
      ? sortedSlots.filter((s) => s.time === calendarTimeFilter)
      : sortedSlots;

    if (targetSlots.length === 0) {
      showToast('투표할 후보 일정이 없어요!', '📅');
      return;
    }

    const nextVotes = { ...(roomData?.votes || {}) };
    targetSlots.forEach((slot) => {
      const slotVotes = { ...(nextVotes[slot.id] || {}) };
      if (choice === null) {
        delete slotVotes[myMember.id];
      } else {
        slotVotes[myMember.id] = choice;
      }
      nextVotes[slot.id] = slotVotes;
    });

    await updateRoom({ votes: nextVotes });
    const scopeText = isFiltered ? `(${calendarTimeFilter}) ` : '';
    if (choice === 'love') {
      showToast(`${scopeText}모든 일정에 좋아요로 일괄 투표했어요!`, '⭕');
    } else if (choice === 'no') {
      showToast(`${scopeText}모든 일정에 어려워요로 일괄 투표했어요!`, '✖️');
    } else {
      showToast(`${scopeText}내 투표를 모두 초기화했어요!`, '🔄');
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    const formattedTime = normalizeTimeInputKR(newSlotTime);
    if (!newSlotDate) {
      showToast('날짜를 선택해 주세요!', '📅');
      return;
    }
    const id = `${newSlotDate}|${formattedTime}`;
    if ((roomData?.slots || []).some((s) => s.id === id)) {
      showToast(formattedTime ? '이미 등록된 후보 시간이에요!' : '이미 등록된 후보 날짜예요!', '⏰');
      return;
    }
    const nextSlots = [...(roomData?.slots || []), { id, date: newSlotDate, time: formattedTime }];
    await updateRoom({ slots: nextSlots });
    setNewSlotTime('');
    setShowAddSlot(false);
    // Do NOT switch calendar filter to that single date! Keep viewing all dates as requested.
    showToast(
      formattedTime
        ? `${formatDateKR(newSlotDate)} ${formattedTime} 후보 시간이 추가되었어요!`
        : `${formatDateKR(newSlotDate)} 후보 날짜가 추가되었어요!`,
      '📅'
    );
  };

  const handleDeleteSlot = async (slotId) => {
    const nextSlots = (roomData?.slots || []).filter((s) => s.id !== slotId);
    const nextVotes = { ...(roomData?.votes || {}) };
    delete nextVotes[slotId];
    const patch = { slots: nextSlots, votes: nextVotes };
    if (roomData?.confirmedSlotId === slotId) {
      patch.confirmedSlotId = null;
    }
    await updateRoom(patch);
    if (selectedCalendarDate && !nextSlots.some((s) => s.date === selectedCalendarDate)) {
      setSelectedCalendarDate(null);
    }
    showToast('후보 일정을 삭제했어요.', '🗑️');
  };

  const handleUpdateRangeTime = (idx, value) => {
    setRangeSlotTimes((prev) => prev.map((t, i) => (i === idx ? value : t)));
  };

  const handleAddRangeTime = () => {
    const defaults = ['낮 12:00', '저녁 5:00', '저녁 7:00'];
    const nextDefault = defaults.find((d) => !rangeSlotTimes.includes(d)) || '저녁 7:00';
    setRangeSlotTimes((prev) => [...prev, nextDefault]);
  };

  const handleRemoveRangeTime = (idx) => {
    setRangeSlotTimes((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleApplyDateRange = async () => {
    if (!roomData) return;
    if (rangeDatesList.length === 0) {
      showToast('선택한 기간에 해당하는 날짜가 없어요!', '📅');
      return;
    }

    if (dateOnlyMode) {
      const nextSlots = rangeDatesList.map((date) => ({
        id: `${date}|`,
        date,
        time: '',
      }));
      await updateRoom({ slots: nextSlots });
      setSelectedCalendarDate(null);
      showToast(`${rangeDatesList.length}일 (날짜만)으로 투표가 설정되었어요!`, '📆');
      return;
    }

    const validTimes = Array.from(
      new Set(rangeSlotTimes.map((t) => normalizeTimeInputKR(t)).filter(Boolean))
    );
    if (validTimes.length === 0) {
      showToast('시간을 1개 이상 입력해 주세요!', '⏰');
      return;
    }
    setRangeSlotTimes(validTimes);

    const nextSlots = [];
    rangeDatesList.forEach((date) => {
      validTimes.forEach((timeLabel) => {
        nextSlots.push({
          id: `${date}|${timeLabel}`,
          date,
          time: timeLabel,
        });
      });
    });

    await updateRoom({ slots: nextSlots });
    setSelectedCalendarDate(null);
    showToast(
      `${rangeDatesList.length}일 × ${validTimes.length}개 시간대(${validTimes.join(', ')})로 설정되었어요!`,
      '📆'
    );
  };

  const handleConfirmSlot = async (slotId) => {
    const nextVal = roomData?.confirmedSlotId === slotId ? null : slotId;
    await updateRoom({ confirmedSlotId: nextVal });
    showToast(nextVal ? '약속 일시가 확정되었어요! 🎉' : '일시 확정을 해제했어요.', '📅');
  };

  const handleCopyScheduleNotice = () => {
    if (!roomData) return;
    const confirmedSlot = (roomData.slots || []).find((s) => s.id === roomData.confirmedSlotId);
    const confirmedPlace = (roomData.places || []).find((p) => p.id === roomData.confirmedPlaceId);
    const url = buildRoomUrl(roomData.code, 'schedule');
    const lines = [
      `🎉 [${roomData.title}] 약속 확정 공지!`,
      ``,
      confirmedSlot
        ? `📅 일시: ${formatDateKR(confirmedSlot.date)}${
            confirmedSlot.time ? ` ${confirmedSlot.time}` : ''
          } (${getDDayText(confirmedSlot.date)})`
        : `📅 일시: 투표 진행 중`,
      confirmedPlace ? `📍 장소: ${confirmedPlace.name}` : `📍 장소: 추후 확정`,
      ``,
      `🔗 모여라 바로가기: ${url}`,
      `(초대코드: ${roomData.code})`,
    ];
    copyText(lines.join('\n'), '카톡 공지가 복사되었어요! 💬', '💬');
  };

  /* ==========================================================================
     PLACE TAB COMPUTATIONS & HANDLERS
  ========================================================================== */
  const rankedPlaces = useMemo(() => {
    return [...(roomData?.places || [])].sort(
      (a, b) => (b.votes?.length || 0) - (a.votes?.length || 0)
    );
  }, [roomData?.places]);

  const handleAddPlace = async (e) => {
    e.preventDefault();
    if (!newPlaceName.trim()) {
      showToast('장소 이름을 입력해 주세요!', '📍');
      return;
    }
    const newPlace = {
      id: `place_${Date.now()}`,
      name: newPlaceName.trim(),
      memo: newPlaceMemo.trim(),
      mapUrl: newPlaceMapUrl.trim(),
      proposerId: myMember?.id || '',
      votes: myMember ? [myMember.id] : [],
    };
    await updateRoom({ places: [...(roomData?.places || []), newPlace] });
    setNewPlaceName('');
    setNewPlaceMemo('');
    setNewPlaceMapUrl('');
    setShowAddPlaceForm(false);
    showToast('새 장소 후보가 등록되었어요! 📍', '📍');
  };

  const handleTogglePlaceVote = async (placeId) => {
    if (!myMember) {
      setShowProfileModal(true);
      return;
    }
    const nextPlaces = (roomData?.places || []).map((p) => {
      if (p.id !== placeId) return p;
      const votes = p.votes || [];
      const has = votes.includes(myMember.id);
      return {
        ...p,
        votes: has ? votes.filter((id) => id !== myMember.id) : [...votes, myMember.id],
      };
    });
    await updateRoom({ places: nextPlaces });
  };

  const handleConfirmPlace = async (placeId) => {
    const nextVal = roomData?.confirmedPlaceId === placeId ? null : placeId;
    await updateRoom({ confirmedPlaceId: nextVal });
    showToast(nextVal ? '모임 장소가 확정되었어요! 🎉' : '장소 확정을 해제했어요.', '📍');
  };

  const handleDeletePlace = async (placeId) => {
    const nextPlaces = (roomData?.places || []).filter((p) => p.id !== placeId);
    const patch = { places: nextPlaces };
    if (roomData?.confirmedPlaceId === placeId) {
      patch.confirmedPlaceId = null;
    }
    await updateRoom(patch);
    showToast('장소 후보를 삭제했어요.', '🗑️');
  };

  /* ==========================================================================
     SETTLEMENT TAB COMPUTATIONS & HANDLERS (100-won unit, infinite rounds)
  ========================================================================== */
  const memberIds = useMemo(() => memberList.map((m) => m.id), [memberList]);

  const settlement = useMemo(
    () => calculateSettlement(roomData?.rounds || [], memberIds),
    [roomData?.rounds, memberIds]
  );

  // Group transfers by receiver for the always-visible 전체 정산 현황 board
  const receiverStatusList = useMemo(() => {
    const byReceiver = {};
    settlement.transfers.forEach((tr) => {
      if (!byReceiver[tr.to]) byReceiver[tr.to] = [];
      byReceiver[tr.to].push(tr);
    });
    return Object.entries(byReceiver).map(([receiverId, list]) => {
      const doneCount = list.filter((tr) => Boolean(roomData?.settledTransfers?.[tr.key])).length;
      return {
        receiverId,
        transfers: list,
        doneCount,
        totalCount: list.length,
        allReceived: list.length > 0 && doneCount === list.length,
        isCompleted: Boolean(roomData?.completedReceivers?.[receiverId]),
      };
    });
  }, [settlement.transfers, roomData?.settledTransfers, roomData?.completedReceivers]);

  // Personal simple formula breakdown for current user (간단정산내역)
  const mySimpleFormula = useMemo(() => {
    if (!myMember || !roomData?.rounds) return null;
    const parts = [];
    let netTotal = 0;

    roomData.rounds.forEach((round, idx) => {
      const calc = settlement.perRoundDetails[round.id];
      if (!calc) return;
      const share = calc.shares[myMember.id] || 0;
      const isExcluded = (round.excludedIds || []).includes(myMember.id);
      if (!isExcluded && share !== 0) {
        parts.push({
          label: `${idx + 1}차`,
          amount: share,
          isCredit: false,
        });
        netTotal += share;
      }
      if (round.payerId === myMember.id && calc.totalAmount !== 0) {
        parts.push({
          label: `${idx + 1}차 결제`,
          amount: -calc.totalAmount,
          isCredit: true,
        });
        netTotal -= calc.totalAmount;
      }
    });

    if (parts.length === 0) return null;

    const expr = parts
      .map((p, idx) => {
        const absStr = `${Math.abs(roundTo100(p.amount)).toLocaleString('ko-KR')}원`;
        if (idx === 0) {
          return p.amount < 0 ? `${p.label} -${absStr}` : `${p.label} ${absStr}`;
        }
        return p.amount < 0 ? `- ${p.label} ${absStr}` : `+ ${p.label} ${absStr}`;
      })
      .join(' ');

    return {
      expr,
      netPayable: roundTo100(netTotal),
    };
  }, [myMember, roomData?.rounds, settlement.perRoundDetails]);

  const updateRoundById = async (roundId, updater) => {
    const nextRounds = (roomData?.rounds || []).map((r) =>
      r.id === roundId ? updater(r) : r
    );
    await updateRoom({ rounds: nextRounds });
  };

  const handleAddRound = async () => {
    const rounds = roomData?.rounds || [];
    const nextNum = rounds.length + 1;
    const defaultPayerId =
      (roomData?.creatorMemberId && roomData?.members?.[roomData.creatorMemberId]
        ? roomData.creatorMemberId
        : myMember?.id || memberList[0]?.id) || '';
    const newId = `round_${Date.now()}`;
    const newRound = {
      id: newId,
      title: `${nextNum}차`,
      amount: 0,
      payerId: defaultPayerId,
      excludedIds: [],
      manualAmounts: {},
      manualReasons: {},
      receipts: [],
    };
    await updateRoom({ rounds: [...rounds, newRound] });
    setExpandedRoundIds((prev) => ({ ...prev, [newId]: true }));
    showToast(`${nextNum}차가 추가되었어요!`, '➕');
  };

  const handleDeleteRound = async (roundId) => {
    const nextRounds = (roomData?.rounds || []).filter((r) => r.id !== roundId);
    await updateRoom({ rounds: nextRounds });
    showToast('해당 차수를 삭제했어요.', '🗑️');
  };

  const handleToggleExcludeMember = async (roundId, memberId) => {
    await updateRoundById(roundId, (r) => {
      const excluded = new Set(r.excludedIds || []);
      const nextManual = { ...(r.manualAmounts || {}) };
      const nextReasons = { ...(r.manualReasons || {}) };
      if (excluded.has(memberId)) {
        excluded.delete(memberId);
      } else {
        excluded.add(memberId);
        delete nextManual[memberId];
        delete nextReasons[memberId];
      }
      return {
        ...r,
        excludedIds: Array.from(excluded),
        manualAmounts: nextManual,
        manualReasons: nextReasons,
      };
    });
  };

  const handleManualAmountChange = async (roundId, memberId, rawVal) => {
    await updateRoundById(roundId, (r) => {
      const nextManual = { ...(r.manualAmounts || {}) };
      const nextReasons = { ...(r.manualReasons || {}) };
      if (rawVal === '' || rawVal === null) {
        delete nextManual[memberId];
        delete nextReasons[memberId];
      } else if (rawVal === '-') {
        nextManual[memberId] = '-';
      } else {
        const parsed = parseInt(String(rawVal).replace(/[^0-9-]/g, ''), 10);
        if (!Number.isNaN(parsed)) {
          nextManual[memberId] = parsed;
        }
      }
      return { ...r, manualAmounts: nextManual, manualReasons: nextReasons };
    });
  };

  const handleStepManualAmount = async (roundId, memberId, currentShare, delta) => {
    const nextVal = roundTo100((Number(currentShare) || 0) + delta);
    await updateRoundById(roundId, (r) => ({
      ...r,
      manualAmounts: { ...(r.manualAmounts || {}), [memberId]: nextVal },
    }));
  };

  const handleToggleLockMember = async (roundId, memberId, currentShare) => {
    await updateRoundById(roundId, (r) => {
      const nextManual = { ...(r.manualAmounts || {}) };
      const nextReasons = { ...(r.manualReasons || {}) };
      if (nextManual[memberId] !== undefined) {
        delete nextManual[memberId];
        delete nextReasons[memberId];
      } else {
        nextManual[memberId] = roundTo100(currentShare);
      }
      return { ...r, manualAmounts: nextManual, manualReasons: nextReasons };
    });
  };

  const handleManualReasonChange = async (roundId, memberId, reasonText) => {
    await updateRoundById(roundId, (r) => ({
      ...r,
      manualReasons: { ...(r.manualReasons || {}), [memberId]: reasonText },
    }));
  };

  const handleResetRoundSplit = async (roundId) => {
    await updateRoundById(roundId, (r) => ({
      ...r,
      manualAmounts: {},
      manualReasons: {},
    }));
    showToast('1/N 균등 분할로 초기화했어요!', '🔄');
  };

  const handleUploadReceipt = async (roundId, files) => {
    if (!files || files.length === 0) return;
    try {
      const added = [];
      for (let i = 0; i < files.length; i += 1) {
        const f = files[i];
        if (!f.type.startsWith('image/')) continue;
        const dataUrl = await compressImageFile(f);
        added.push({
          id: `rcpt_${Date.now()}_${i}`,
          name: f.name,
          dataUrl,
        });
      }
      if (added.length === 0) {
        showToast('이미지 파일만 첨부할 수 있어요!', '🧾');
        return;
      }
      await updateRoundById(roundId, (r) => ({
        ...r,
        receipts: [...(r.receipts || []), ...added],
      }));
      showToast(`영수증 ${added.length}장이 첨부되었어요!`, '🧾');
    } catch (err) {
      console.error(err);
      showToast('영수증 업로드에 실패했어요.', '⚠️');
    }
  };

  const handleDeleteReceipt = async (roundId, receiptId) => {
    await updateRoundById(roundId, (r) => ({
      ...r,
      receipts: (r.receipts || []).filter((rc) => rc.id !== receiptId),
    }));
    showToast('영수증을 삭제했어요.', '🗑️');
  };

  const handleToggleSettledTransfer = async (transferKey) => {
    const prev = roomData?.settledTransfers || {};
    const nextVal = !prev[transferKey];
    await updateRoom({
      settledTransfers: { ...prev, [transferKey]: nextVal },
    });
    showToast(
      nextVal ? '송금확인 완료! 받는 분 화면에 입금 확인이 표시됩니다 ✅' : '송금확인을 취소했어요.',
      nextVal ? '✅' : '↩️'
    );
  };

  const handleToggleReceiverComplete = async (receiverId) => {
    const prev = roomData?.completedReceivers || {};
    const nextVal = !prev[receiverId];
    await updateRoom({
      completedReceivers: { ...prev, [receiverId]: nextVal },
    });
    showToast(nextVal ? '정산완료 처리되었어요! 🎉' : '정산완료를 취소했어요.', nextVal ? '🎉' : '↩️');
  };

  const handleAddExtraMember = async (e, roundId) => {
    e.preventDefault();
    const name = (roundExtraMemberInputs[roundId] || '').trim();
    if (!name) return;
    const id = `m_extra_${Date.now()}_${Math.floor(Math.random() * 100)}`;
    const nextOrder =
      memberList.reduce(
        (max, m, idx) => Math.max(max, typeof m.order === 'number' ? m.order : idx),
        -1
      ) + 1;
    const nextMembers = {
      ...(roomData?.members || {}),
      [id]: {
        id,
        name,
        order: nextOrder,
        colorIdx: memberList.length % PASTEL_PALETTE.length,
        bank: '',
        account: '',
        isExtra: true,
      },
    };
    await updateRoom({ members: nextMembers });
    setRoundExtraMemberInputs((prev) => ({ ...prev, [roundId]: '' }));
    showToast(`${name}님이 정산 인원으로 추가되었어요!`, '✨');
  };

  const handleDeleteExtraMember = async (memberId) => {
    if (!roomData) return;
    const target = roomData.members?.[memberId];
    if (!target) return;

    const nextMembers = { ...(roomData.members || {}) };
    delete nextMembers[memberId];

    const nextRounds = (roomData.rounds || []).map((r) => {
      const nextManual = { ...(r.manualAmounts || {}) };
      const nextReasons = { ...(r.manualReasons || {}) };
      delete nextManual[memberId];
      delete nextReasons[memberId];
      return {
        ...r,
        payerId: r.payerId === memberId ? roomData.creatorMemberId || '' : r.payerId,
        excludedIds: (r.excludedIds || []).filter((id) => id !== memberId),
        manualAmounts: nextManual,
        manualReasons: nextReasons,
      };
    });

    const nextSettled = { ...(roomData.settledTransfers || {}) };
    Object.keys(nextSettled).forEach((k) => {
      if (k.startsWith(`${memberId}->`) || k.endsWith(`->${memberId}`)) {
        delete nextSettled[k];
      }
    });

    await updateRoom({
      members: nextMembers,
      rounds: nextRounds,
      settledTransfers: nextSettled,
    });
    showToast(`${target.name}님을 정산 인원에서 삭제했어요.`, '🗑️');
  };

  const handleCopySingleRoundText = (round, idx) => {
    const calc = settlement.perRoundDetails[round.id];
    if (!calc) return;
    const payer = roomData?.members?.[round.payerId];
    const lines = [
      `🧾 [${roomData.title}] ${idx + 1}차 (${round.title}) 정산`,
      `💰 총 결제금액: ${formatWon(calc.totalAmount)}`,
      payer ? `💳 결제자: ${payer.name}${payer.account ? ` (${payer.bank} ${payer.account})` : ''}` : '',
      ``,
      ...memberList.map((m) => {
        if ((round.excludedIds || []).includes(m.id)) return `- ${m.name}: 제외`;
        const share = calc.shares[m.id] || 0;
        const reason = round.manualReasons?.[m.id];
        return `- ${m.name}: ${formatWon(share)}${reason ? ` (${reason})` : ''}`;
      }),
    ].filter(Boolean);
    copyText(lines.join('\n'), `${idx + 1}차 정산 내역이 복사되었어요!`, '📋');
  };

  const handleCopyFullSettlementText = () => {
    if (!roomData) return;
    const url = buildRoomUrl(roomData.code, 'settlement');
    const lines = [
      `💸 [${roomData.title}] 모여라 더치페이 정산서`,
      `총 지출: ${formatWon(settlement.totalSpent)} (${(roomData.rounds || []).length}개 차수)`,
      ``,
      `📌 송금 안내`,
      ...(settlement.transfers.length > 0
        ? settlement.transfers.map((tr) => {
            const fromM = roomData.members?.[tr.from];
            const toM = roomData.members?.[tr.to];
            const acc = toM?.account ? ` [${toM.bank} ${toM.account}]` : '';
            const done = roomData.settledTransfers?.[tr.key] ? ' ✅' : '';
            return `• ${fromM?.name || '?'} ➔ ${toM?.name || '?'}: ${formatWon(tr.amount)}${acc}${done}`;
          })
        : ['정산할 금액이 없습니다!']),
      ``,
      `🔗 더치페이 바로가기: ${url}`,
    ];
    copyText(lines.join('\n'), '전체 카톡 정산서가 복사되었어요! 💬', '💬');
  };

  /* ==========================================================================
     RENDER
  ========================================================================== */
  const myOutgoingTransfers = useMemo(
    () => (myMember ? settlement.transfers.filter((tr) => tr.from === myMember.id) : []),
    [settlement.transfers, myMember]
  );
  const myIncomingTransfers = useMemo(
    () => (myMember ? settlement.transfers.filter((tr) => tr.to === myMember.id) : []),
    [settlement.transfers, myMember]
  );

  const avgPerPerson = memberList.length > 0 ? roundTo100(settlement.totalSpent / memberList.length) : 0;

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#2D3142] pb-20">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, sans-serif; background-color: #FFFDF9; }
        .font-cute { font-family: 'Jua', 'Noto Sans KR', sans-serif; }
      `}</style>

      {/* Floating Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-[#2D3142] text-white px-4 py-2.5 rounded-full shadow-lg text-xs font-bold flex items-center gap-2 max-w-[90vw]">
          <span>{toast.icon}</span>
          <span className="truncate">{toast.msg}</span>
        </div>
      )}

      <div className="max-w-xl mx-auto min-h-screen flex flex-col">
        {!authReady ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="text-5xl mb-4 animate-bounce">🗓️</div>
            <p className="font-cute text-xl text-[#2D3142]">모여라를 불러오는 중...</p>
          </div>
        ) : !currentRoomCode ? (
          /* ================================================================
             HOME SCREEN (Clean 2-Choice Start: 모임장 vs 참여자)
          ================================================================ */
          <div className="px-4 pt-8 pb-8 space-y-5 flex-1 flex flex-col justify-center">
            <header className="text-center space-y-2 py-2">
              <div className="inline-flex items-center gap-1.5 bg-[#FFF0EB] text-[#FF7E6B] px-3.5 py-1 rounded-full text-xs font-bold border border-[#FFD6CC]">
                <Sparkles className="w-3.5 h-3.5" />
                앱 설치 없이 링크 하나로 다 함께 모여요!
              </div>
              <h1 className="font-cute text-4xl tracking-tight text-[#2D3142] flex items-center justify-center gap-2">
                <span>모여라</span>
                <span className="text-3xl">🗓️</span>
              </h1>
              <p className="text-sm text-slate-500">
                약속·여행 일정 투표부터 무한 차수 더치페이 정산까지 한 번에!
              </p>
            </header>

            {/* MAIN CHOICE 1: 🏡 모임장으로 모임 만들기 (Dropdown) */}
            <section className="bg-white border border-[#F3EAE0] rounded-3xl shadow-sm overflow-hidden transition">
              <button
                type="button"
                onClick={() => setHomeMenuOpen((prev) => (prev === 'host' ? null : 'host'))}
                className={`w-full p-5 flex items-center justify-between gap-3 text-left transition ${
                  homeMenuOpen === 'host'
                    ? 'bg-gradient-to-r from-[#FF7E6B] to-[#FF9B71] text-white'
                    : 'hover:bg-[#FFF9F6] text-[#2D3142]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                      homeMenuOpen === 'host' ? 'bg-white/20' : 'bg-[#FFF0EB]'
                    }`}
                  >
                    🏡
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-base">모임장으로 모임 만들기</div>
                    <div
                      className={`text-xs mt-0.5 ${
                        homeMenuOpen === 'host' ? 'text-white/90' : 'text-slate-400'
                      }`}
                    >
                      새 모임 개설 · 일정 투표 또는 더치페이만 바로 시작
                    </div>
                  </div>
                </div>
                {homeMenuOpen === 'host' ? (
                  <ChevronUp className="w-5 h-5 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 shrink-0 text-slate-400" />
                )}
              </button>

              {homeMenuOpen === 'host' && (
                <form
                  onSubmit={handleCreateRoom}
                  className="p-5 pt-4 space-y-4 border-t border-[#F3EAE0] bg-white"
                >
                  {/* Mode Switcher: 일정+더치페이 vs 더치페이만 하기 */}
                  <div className="grid grid-cols-2 gap-1.5 bg-[#F5ECE2]/80 p-1 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setCreateMode('full')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                        createMode === 'full'
                          ? 'bg-white text-[#FF7E6B] shadow-xs'
                          : 'text-slate-500 hover:text-[#2D3142]'
                      }`}
                    >
                      <CalendarIcon className="w-3.5 h-3.5" />
                      일정 + 더치페이
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateMode('settlement')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                        createMode === 'settlement'
                          ? 'bg-white text-[#0F766E] shadow-xs'
                          : 'text-slate-500 hover:text-[#2D3142]'
                      }`}
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      더치페이만 하기
                    </button>
                  </div>

                  {createMode === 'settlement' && (
                    <div className="bg-[#EAF9F6] border border-[#C9EFE8] rounded-2xl px-3.5 py-2.5 text-xs text-[#0F766E] font-semibold">
                      💸 일정 투표 없이 모임 이름만 적고 바로 더치페이 정산을 시작해요!
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        모임 이름 *
                      </label>
                      <input
                        type="text"
                        value={createTitle}
                        onChange={(e) => setCreateTitle(e.target.value)}
                        placeholder={
                          createMode === 'settlement'
                            ? '예: 오늘 저녁 번개 정산 💸'
                            : '예: 제주도 2박3일, 금요일 맛집 번개 🍕'
                        }
                        className="w-full bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#FF7E6B]"
                      />
                    </div>

                    <div className="bg-[#FFF9EB] border border-[#FFE08A] rounded-2xl p-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-bold text-[#B45309]">
                          🏡 모임장 (개설자)
                        </label>
                        <span className="text-[10px] font-bold text-[#D97706]">
                          기본 세팅 · 기본 결제자
                        </span>
                      </div>
                      <input
                        type="text"
                        value={createHostName}
                        onChange={(e) => setCreateHostName(e.target.value)}
                        placeholder="모임장 이름 입력 (예: 민지)"
                        maxLength={12}
                        className="w-full bg-white border border-[#FDE08B] rounded-xl px-3.5 py-2 text-sm font-bold text-[#2D3142] focus:outline-none focus:border-[#F59E0B]"
                      />
                    </div>

                    {createMode === 'full' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          간단한 메모 (선택)
                        </label>
                        <input
                          type="text"
                          value={createDesc}
                          onChange={(e) => setCreateDesc(e.target.value)}
                          placeholder="예: 참여자들 편한 날짜 다 골라주세요!"
                          className="w-full bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#FF7E6B]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Schedule Fields (Hidden when 더치페이만 하기) */}
                  {createMode === 'full' && (
                    <>
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-slate-600">후보 날짜 선택 *</label>
                          <span className="text-[11px] font-bold text-[#FF7E6B]">
                            {createDates.length}일 선택됨
                          </span>
                        </div>
                        <MiniCalendar
                          selectedDates={createDates}
                          onToggleDate={handleToggleCreateDate}
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-slate-600">후보 시간대 선택</label>
                          <button
                            type="button"
                            onClick={() => setCreateDateOnly((v) => !v)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                              createDateOnly
                                ? 'bg-[#FFF0EB] border-[#FF7E6B] text-[#FF7E6B]'
                                : 'bg-[#FFFDF9] border-[#EDE3D8] text-slate-500'
                            }`}
                          >
                            {createDateOnly ? '✓ 날짜만 정하기 (시간 없음)' : '📅 날짜만 정하기'}
                          </button>
                        </div>
                        {createDateOnly ? (
                          <div className="bg-[#FFFDF9] border border-dashed border-[#EDE3D8] rounded-2xl px-3.5 py-2.5 text-xs text-slate-500">
                            📅 시간 없이 선택한{' '}
                            <span className="font-bold text-[#FF7E6B]">{createDates.length}일</span>{' '}
                            날짜만으로 투표가 생성돼요!
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap gap-1.5 mb-2">
                              {Array.from(new Set([...PRESET_TIMES, ...createTimes])).map((time) => {
                                const active = createTimes.includes(time);
                                return (
                                  <button
                                    key={time}
                                    type="button"
                                    onClick={() => handleToggleCreateTime(time)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                                      active
                                        ? 'bg-[#4ECDC4] text-white shadow-sm'
                                        : 'bg-[#FFFDF9] text-slate-500 border border-[#EDE3D8] hover:bg-[#F5ECE2]'
                                    }`}
                                  >
                                    {time}
                                  </button>
                                );
                              })}
                            </div>
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={customTimeInput}
                                onChange={(e) => setCustomTimeInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddCustomTime();
                                  }
                                }}
                                placeholder="직접 입력 (예: 1830 또는 저녁 5:00)"
                                className="flex-1 min-w-0 bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#4ECDC4]"
                              />
                              <button
                                type="button"
                                onClick={handleAddCustomTime}
                                className="px-3 py-1.5 bg-[#F5ECE2] hover:bg-[#EAE0D3] text-[#2D3142] rounded-xl text-xs font-bold transition"
                              >
                                + 추가
                              </button>
                            </div>
                          </>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          첫 장소·메뉴 후보 (선택)
                        </label>
                        <input
                          type="text"
                          value={createFirstPlace}
                          onChange={(e) => setCreateFirstPlace(e.target.value)}
                          placeholder="예: 강남역 파스타 맛집"
                          className="w-full bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#FF7E6B]"
                        />
                      </div>
                    </>
                  )}

                  {/* Pre-register 참여자 (useful for both full & dutch-only) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-600">
                        참여자 이름 미리 입력 (선택)
                      </label>
                      {createPreMembers.length > 0 && (
                        <span className="text-[11px] font-bold text-[#4ECDC4]">
                          {createPreMembers.length}명 등록됨
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mb-2">
                      미리 넣어두면 링크로 들어온 참여자가 이름을 고르거나 새로 입력할 수 있어요
                    </p>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={preMemberInput}
                        onChange={(e) => setPreMemberInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddPreMembers();
                          }
                        }}
                        placeholder="참여자 이름 입력 (쉼표로 여러 명 가능: 지훈, 서연, 현우)"
                        className="flex-1 min-w-0 bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#4ECDC4]"
                      />
                      <button
                        type="button"
                        onClick={handleAddPreMembers}
                        className="px-3.5 py-2 bg-[#4ECDC4] hover:bg-[#3dbdb4] text-white rounded-xl text-xs font-bold transition shrink-0"
                      >
                        + 추가
                      </button>
                    </div>
                    {createPreMembers.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {createPreMembers.map((name, idx) => (
                          <span key={`${name}_${idx}`} className="inline-flex items-center gap-1">
                            <MemberBadge
                              num={idx + 2}
                              name={name}
                              palette={getPaletteByIndex(idx + 1)}
                              size="xs"
                              chip
                            />
                            <button
                              type="button"
                              onClick={() => handleRemovePreMember(name)}
                              className="-ml-2 w-4 h-4 rounded-full bg-white border border-[#EDE3D8] text-slate-400 hover:text-red-500 inline-flex items-center justify-center text-[10px] shadow-xs"
                              title="삭제"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isCreating}
                    className={`w-full py-3.5 text-white font-bold text-sm rounded-2xl shadow-md transition active:scale-[0.99] disabled:opacity-50 ${
                      createMode === 'settlement'
                        ? 'bg-[#0F766E] hover:bg-[#0d655e]'
                        : 'bg-[#2D3142] hover:bg-[#1f2230]'
                    }`}
                  >
                    {isCreating
                      ? '모임 만드는 중...'
                      : createMode === 'settlement'
                      ? '더치페이 바로 시작하기 💸'
                      : '모임 개설하고 링크 공유하기 🚀'}
                  </button>
                </form>
              )}
            </section>

            {/* MAIN CHOICE 2: 🚪 기존 모임 다시 들어가기 (기억된 내 이름으로 자동 접속 · 모임장 삭제 가능) */}
            <section className="bg-white border border-[#F3EAE0] rounded-3xl shadow-sm overflow-hidden transition">
              <div className="p-5 pb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF4CE] flex items-center justify-center text-2xl shrink-0">
                    🚪
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-[#2D3142]">기존 모임 다시 들어가기</span>
                      {recentRooms.length > 0 && (
                        <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF0EB] text-[#FF7E6B]">
                          {recentRooms.length}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      처음 입장한 이름으로 바로 다시 접속해요
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-1">
                {recentRooms.length === 0 ? (
                  <div className="bg-[#FFFDF9] border border-dashed border-[#EDE3D8] rounded-2xl px-4 py-3.5 text-center text-xs text-slate-400 leading-relaxed">
                    아직 참여한 모임이 없어요. 모임을 만들거나 초대코드로 입장하면 여기에 자동으로 저장돼요!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {recentRooms.map((r) => {
                      const savedMemberId = myMemberIds[r.code] || r.memberId || '';
                      const cachedRoom = localRooms[r.code];
                      const cachedMember = savedMemberId ? cachedRoom?.members?.[savedMemberId] : null;
                      const displayName = r.memberName || cachedMember?.name || '';
                      const displayIsHost =
                        r.isHost !== undefined
                          ? Boolean(r.isHost)
                          : Boolean(savedMemberId && cachedRoom?.creatorMemberId === savedMemberId);

                      return (
                        <div
                          key={r.code}
                          className="flex items-center gap-2 bg-[#FFFDF9] hover:bg-[#FFF8F2] border border-[#EDE3D8] rounded-2xl p-2.5 pl-3.5 transition"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleReenterSavedRoom({
                                ...r,
                                memberId: savedMemberId,
                                memberName: displayName,
                                isHost: displayIsHost,
                              })
                            }
                            className="flex-1 min-w-0 text-left group"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-bold text-sm text-[#2D3142] group-hover:text-[#FF7E6B] truncate transition">
                                {r.title || r.code}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                              <span className="text-[11px] font-bold text-slate-400">
                                코드 {r.code}
                              </span>
                              {displayName && (
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                    displayIsHost
                                      ? 'bg-[#FFF0EB] text-[#E05A47]'
                                      : 'bg-[#E6FAF8] text-[#0F766E]'
                                  }`}
                                >
                                  {displayName} · {displayIsHost ? '모임장' : '참여자'}
                                </span>
                              )}
                            </div>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {displayIsHost ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteTargetRoom({
                                    code: r.code,
                                    title: r.title || r.code,
                                    isHost: true,
                                    memberName: displayName,
                                  });
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-500 text-[11px] font-bold inline-flex items-center gap-1 transition"
                                title="모임 완전히 삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>삭제</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteTargetRoom({
                                    code: r.code,
                                    title: r.title || r.code,
                                    isHost: false,
                                    memberName: displayName,
                                  });
                                }}
                                className="p-1.5 rounded-xl text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition"
                                title="내 목록에서 지우기"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* MAIN CHOICE 3: 👋 참여자로 모임 참가하기 (Dropdown: 초대코드 + QR) */}
            <section className="bg-white border border-[#F3EAE0] rounded-3xl shadow-sm overflow-hidden transition">
              <button
                type="button"
                onClick={() => setHomeMenuOpen((prev) => (prev === 'guest' ? null : 'guest'))}
                className={`w-full p-5 flex items-center justify-between gap-3 text-left transition ${
                  homeMenuOpen === 'guest'
                    ? 'bg-gradient-to-r from-[#2EC4B6] to-[#4ECDC4] text-white'
                    : 'hover:bg-[#F5FDFC] text-[#2D3142]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                      homeMenuOpen === 'guest' ? 'bg-white/20' : 'bg-[#E6FAF8]'
                    }`}
                  >
                    👋
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-base">참여자로 모임 참가하기</div>
                    <div
                      className={`text-xs mt-0.5 ${
                        homeMenuOpen === 'guest' ? 'text-white/90' : 'text-slate-400'
                      }`}
                    >
                      초대코드 또는 QR 스캔으로 새 모임에 합류해요
                    </div>
                  </div>
                </div>
                {homeMenuOpen === 'guest' ? (
                  <ChevronUp className="w-5 h-5 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 shrink-0 text-slate-400" />
                )}
              </button>

              {homeMenuOpen === 'guest' && (
                <div className="p-5 pt-4 space-y-4 border-t border-[#F3EAE0] bg-white">
                  {/* 1. 초대코드로 시작하기 */}
                  <form onSubmit={handleJoinByCode} className="space-y-2">
                    <label className="block text-xs font-bold text-slate-600">
                      🔑 초대코드로 시작하기 (예: {getMonthPrefixYYMM()}003)
                    </label>
                    <div className="flex items-center gap-2 w-full">
                      <input
                        type="text"
                        value={joinCodeInput}
                        onChange={(e) => setJoinCodeInput(e.target.value)}
                        placeholder={`초대코드 또는 공유 링크 입력`}
                        className="flex-1 min-w-0 w-full bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-[#4ECDC4]"
                      />
                      <button
                        type="submit"
                        className="px-4 sm:px-5 py-2.5 bg-[#4ECDC4] hover:bg-[#3cbdb4] text-white font-bold text-sm rounded-2xl transition shrink-0 whitespace-nowrap"
                      >
                        입장
                      </button>
                    </div>
                  </form>

                  {/* 2. QR로 시작하기 */}
                  <div className="pt-2 border-t border-[#F3EAE0]">
                    <button
                      type="button"
                      onClick={() => setShowQrScannerModal(true)}
                      className="w-full py-3 px-4 rounded-2xl bg-[#2D3142] hover:bg-[#1f2230] text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-xs"
                    >
                      <QrCodeIcon className="w-4 h-4 text-[#7CE3D8]" />
                      <span>QR로 시작하기 (모임장 QR 스캔)</span>
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Discreet Sample Room & Web App Home Screen Install */}
            <div className="flex flex-col items-center gap-1.5 pt-2">
              <button
                type="button"
                onClick={handleOpenSampleRoom}
                disabled={isCreating}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-[#FF7E6B] transition px-3 py-1.5 rounded-full hover:bg-[#FFF0EB]"
              >
                <span>🍊</span>
                <span>체험용 제주 여행 샘플 모임 먼저 구경하기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {!isStandaloneApp && (
                <button
                  type="button"
                  onClick={handleInstallWebApp}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0F766E] bg-[#EAF9F6] hover:bg-[#D5F5EF] border border-[#C9EFE8] px-3.5 py-1.5 rounded-full transition"
                >
                  <span>📱</span>
                  <span>홈 화면에 모여라 웹앱 추가하기</span>
                </button>
              )}
            </div>
          </div>
        ) : roomNotFound ? (
          /* ================================================================
             ROOM NOT FOUND VIEW
          ================================================================ */
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="text-5xl">🔍</div>
            <h2 className="font-cute text-2xl text-[#2D3142]">모임을 찾을 수 없어요</h2>
            <p className="text-xs text-slate-500">
              코드 <span className="font-bold text-[#FF7E6B]">{currentRoomCode}</span> 모임이 삭제되었거나 존재하지 않아요.
            </p>
            <button
              type="button"
              onClick={() => {
                const deadCode = currentRoomCode;
                setRecentRooms((prev) => prev.filter((r) => r.code !== deadCode));
                setLocalRooms((prev) => {
                  const next = { ...prev };
                  delete next[deadCode];
                  return next;
                });
                setCurrentRoomCode('');
              }}
              className="px-5 py-2.5 bg-[#2D3142] text-white rounded-2xl text-xs font-bold"
            >
              홈으로 돌아가기
            </button>
          </div>
        ) : !roomData ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="text-4xl mb-3 animate-pulse">🗓️</div>
            <p className="text-sm font-bold text-slate-500">모임 정보를 불러오는 중...</p>
          </div>
        ) : !myMember ? (
          /* ================================================================
             GUEST ONBOARDING GATE (링크/참여자로 입장 시 이름 먼저 선택·입력)
          ================================================================ */
          <div className="flex-1 px-4 py-8 flex flex-col justify-center space-y-4">
            <div className="bg-white border border-[#F3EAE0] rounded-3xl p-5 shadow-md space-y-5">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E6FAF8] text-[#0F766E] text-[11px] font-bold">
                    👋 참여자로 모임 참가하기
                  </div>
                  <h1 className="font-bold text-lg text-[#2D3142]">{roomData.title}</h1>
                  <p className="text-xs text-slate-400">
                    코드 <span className="font-bold text-[#FF7E6B]">{roomData.code}</span> ·{' '}
                    {activeTab === 'settlement'
                      ? '이름을 선택하면 바로 더치페이로 넘어가요 💸'
                      : '이름을 선택하면 바로 일정 투표로 넘어가요 🗓️'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentRoomCode('')}
                  className="p-2 rounded-xl bg-[#FFFDF9] border border-[#EDE3D8] text-slate-400 hover:text-[#2D3142]"
                  title="홈으로"
                >
                  <Home className="w-4 h-4" />
                </button>
              </div>

              {/* 1. 미리 등록된 참여자에서 선택 */}
              {(() => {
                const guestCandidates = memberList.filter(
                  (m) => showHostRecovery || m.id !== roomData.creatorMemberId
                );
                const hasHost = Boolean(
                  roomData.creatorMemberId && roomData.members?.[roomData.creatorMemberId]
                );
                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-600">
                        1. 내 이름 선택하기
                      </label>
                      {hasHost && !showHostRecovery && (
                        <button
                          type="button"
                          onClick={() => setShowHostRecovery(true)}
                          className="text-[10px] font-semibold text-slate-400 hover:text-slate-600 underline"
                        >
                          모임장으로 입장
                        </button>
                      )}
                    </div>
                    {guestCandidates.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {guestCandidates.map((m) => {
                          const meta = memberMetaMap[m.id];
                          const isMemberHost = roomData.creatorMemberId === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => handleSelectExistingMember(m)}
                              className="rounded-full hover:scale-105 active:scale-95 transition"
                            >
                              <MemberBadge
                                num={meta?.num || 1}
                                name={isMemberHost ? `${m.name} (모임장)` : m.name}
                                palette={meta?.palette}
                                size="md"
                                chip
                              />
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 bg-[#FFFDF9] border border-dashed border-[#EDE3D8] rounded-2xl px-3 py-2.5">
                        아직 등록된 참여자 이름이 없어요. 아래에 본인 이름을 입력해 입장해 주세요!
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* 2. 새 참여자 이름 직접 입력하기 */}
              <form
                onSubmit={(e) => handleGuestJoinNew(e)}
                className="space-y-3 pt-4 border-t border-[#F3EAE0]"
              >
                <label className="block text-xs font-bold text-slate-600">
                  2. 또는 새 이름으로 직접 입장하기
                </label>
                <input
                  type="text"
                  value={guestNameInput}
                  onChange={(e) => setGuestNameInput(e.target.value)}
                  placeholder="본인 이름 입력 (예: 지훈)"
                  maxLength={12}
                  className="w-full bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl px-4 py-2.5 text-sm font-bold focus:outline-none focus:border-[#4ECDC4]"
                />

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1.5">
                    내 파스텔 색상 고르기
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {PASTEL_PALETTE.map((pal, idx) => (
                      <button
                        key={pal.name}
                        type="button"
                        onClick={() => setGuestColorIdx(idx)}
                        title={pal.name}
                        className={`h-8 rounded-xl border-2 flex items-center justify-center transition ${
                          guestColorIdx === idx ? 'scale-105 ring-2 ring-[#2D3142]' : ''
                        }`}
                        style={{ backgroundColor: pal.bg, borderColor: pal.border }}
                      >
                        <span
                          className="w-4 h-4 rounded-full text-[10px] font-extrabold flex items-center justify-center"
                          style={{ backgroundColor: pal.numBg, color: pal.numText }}
                        >
                          {idx + 1}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {activeTab === 'settlement' && (
                  <div className="grid grid-cols-5 gap-2">
                    <input
                      type="text"
                      value={guestBankInput}
                      onChange={(e) => setGuestBankInput(e.target.value)}
                      placeholder="은행 (선택)"
                      className="col-span-2 bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#4ECDC4]"
                    />
                    <input
                      type="text"
                      value={guestAccountInput}
                      onChange={(e) => setGuestAccountInput(e.target.value)}
                      placeholder="계좌번호 (선택)"
                      className="col-span-3 bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#4ECDC4]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleGuestJoinNew(null, 'schedule')}
                    className={`py-3 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                      activeTab !== 'settlement'
                        ? 'bg-[#FF7E6B] hover:bg-[#f06e5b] text-white shadow-sm'
                        : 'bg-[#FFF0EB] hover:bg-[#FFE2D9] text-[#C84B39]'
                    }`}
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    일정 투표 입장
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGuestJoinNew(null, 'settlement')}
                    className={`py-3 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                      activeTab === 'settlement'
                        ? 'bg-[#0F766E] hover:bg-[#0c645d] text-white shadow-sm'
                        : 'bg-[#EAF9F6] hover:bg-[#D5F5EF] text-[#0F766E]'
                    }`}
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    더치페이 입장
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* ================================================================
             ROOM SCREEN (HEADER + 3 TABS)
          ================================================================ */
          <div className="flex-1 flex flex-col">
            {/* Sticky Room Header */}
            <header className="sticky top-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-sm border-b border-[#F3EAE0] px-4 pt-3 pb-2.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setCurrentRoomCode('')}
                    className="p-2 rounded-2xl bg-white border border-[#EDE3D8] text-slate-500 hover:text-[#2D3142] shrink-0 transition"
                    title="홈으로"
                  >
                    <Home className="w-4 h-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    {isEditingTitle ? (
                      <form
                        onSubmit={handleSaveRoomTitle}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          value={editingTitleValue}
                          onChange={(e) => setEditingTitleValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') setIsEditingTitle(false);
                          }}
                          autoFocus
                          maxLength={40}
                          placeholder="모임 이름 입력"
                          className="flex-1 min-w-0 bg-white border border-[#FF7E6B] rounded-xl px-2.5 py-1 text-sm font-bold text-[#2D3142] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="p-1.5 rounded-xl bg-[#FF7E6B] hover:bg-[#f06e5b] text-white shrink-0 transition"
                          title="이름 저장"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingTitle(false)}
                          className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 shrink-0 transition"
                          title="취소"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-1 min-w-0">
                        <h1 className="font-bold text-base text-[#2D3142] truncate">
                          {roomData.title}
                        </h1>
                        <button
                          type="button"
                          onClick={handleStartEditTitle}
                          className="p-1 rounded-lg text-slate-400 hover:text-[#FF7E6B] hover:bg-[#FFF0EB] shrink-0 transition"
                          title="모임 이름 수정"
                          aria-label="모임 이름 수정"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQrTargetTab(activeTab === 'settlement' ? 'settlement' : 'schedule');
                            setShowQrModal(true);
                          }}
                          className="p-1.5 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE2D9] border border-[#FFD6CC] text-[#FF7E6B] shrink-0 transition inline-flex items-center gap-1"
                          title="초대코드 · 일정링크 · 정산링크 · QR 공유"
                          aria-label="모임 공유하기"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    {roomData.description && (
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{roomData.description}</p>
                    )}
                  </div>
                </div>

                {/* Current User Edit Profile Button (Switching disabled) */}
                <button
                  type="button"
                  onClick={openEditProfileModal}
                  className="shrink-0 rounded-full hover:scale-[1.03] active:scale-95 transition"
                  title="내 프로필 · 정산 계좌 수정"
                >
                  {myMember ? (
                    <MemberBadge
                      num={memberMetaMap[myMember.id]?.num || 1}
                      name={isHost ? `${myMember.name}·모임장` : myMember.name}
                      palette={memberMetaMap[myMember.id]?.palette}
                      size="xs"
                      chip
                    />
                  ) : (
                    <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#FF7E6B] text-white text-xs font-bold">
                      입장하기
                    </span>
                  )}
                </button>
              </div>

              {/* Member Pastel Numbered Stack (Read-only display — switching disabled) */}
              {memberList.length > 0 && (
                <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
                  <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                    <span className="text-[11px] font-semibold text-slate-400 mr-0.5 shrink-0">
                      참여자 {memberList.length}명
                    </span>
                    {memberList.map((m) => {
                      const meta = memberMetaMap[m.id];
                      const isMe = m.id === myMember?.id;
                      const isMemberHost = roomData?.creatorMemberId === m.id;
                      return (
                        <span
                          key={m.id}
                          className={`rounded-full shrink-0 inline-flex items-center gap-0.5 select-none ${
                            isMe ? 'ring-2 ring-[#2D3142]/35' : 'opacity-85'
                          }`}
                        >
                          <MemberBadge
                            num={meta?.num || 1}
                            name={isMemberHost ? `${m.name}·모임장` : m.name}
                            palette={meta?.palette}
                            size="xs"
                            chip
                          />
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3 Main Tabs */}
              <nav className="grid grid-cols-3 gap-1.5 bg-[#F5ECE2]/80 p-1 rounded-2xl">
                {[
                  { id: 'schedule', label: '일정 투표', icon: CalendarIcon },
                  { id: 'place', label: '장소 투표', icon: MapPin },
                  { id: 'settlement', label: '더치페이', icon: Wallet },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-white text-[#2D3142] shadow-sm'
                          : 'text-slate-500 hover:text-[#2D3142]'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF7E6B]' : ''}`} />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </header>

            {/* ==============================================================
               TAB BODY
            ============================================================== */}
            <main className="flex-1 px-4 py-4 space-y-4">
              {activeTab === 'schedule' && (
                /* ============================================================
                   TAB 1: SCHEDULE VOTING (Calendar First + Circular Rings)
                ============================================================ */
                <div className="space-y-4">
                  {/* Confirmed Banner */}
                  {roomData.confirmedSlotId && (() => {
                    const cSlot = (roomData.slots || []).find((s) => s.id === roomData.confirmedSlotId);
                    if (!cSlot) return null;
                    return (
                      <div className="bg-gradient-to-r from-[#4ECDC4] to-[#65D6CE] text-white rounded-3xl p-4 shadow-md space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="inline-block bg-white/25 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-1">
                              🎉 약속 일시 확정 · {getDDayText(cSlot.date)}
                            </span>
                            <div className="font-cute text-xl">
                              {formatDateKR(cSlot.date)}
                              {cSlot.time ? ` ${cSlot.time}` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleConfirmSlot(cSlot.id)}
                            className="text-[11px] font-bold bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-xl transition"
                          >
                            확정 취소
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyScheduleNotice}
                          className="w-full py-2 bg-white text-[#0F766E] rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs hover:bg-[#F0FDFA] transition"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          카톡 공지 복사하기
                        </button>
                      </div>
                    );
                  })()}

                  {/* Primary Calendar Card */}
                  <section className="bg-white border border-[#F3EAE0] rounded-3xl p-4 shadow-sm space-y-4">
                    <div className="space-y-1.5">
                      <h2 className="font-bold text-sm text-[#2D3142]">🗓️ 달력에 일정 투표하기</h2>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        달력에 해당 날짜를 터치할 때마다 투표선택이 변경됩니다. 아래 날짜, 시간 별로 투표하기에서도 투표할 수 있습니다.
                      </p>
                      <div className="flex items-center gap-2 flex-wrap text-[10px] font-bold text-slate-500 bg-[#F4F9FF] border border-[#DBEAFE] rounded-xl px-2.5 py-1.5">
                        <span className="text-[#0369A1]">터치 순서:</span>
                        <span className="inline-flex items-center gap-1 text-[#E05A47]">
                          <VoteShapeIcon type="love" size={11} /> 좋아
                        </span>
                        <span className="text-slate-300">➔</span>
                        <span className="inline-flex items-center gap-1 text-[#B45309]">
                          <VoteShapeIcon type="ok" size={11} /> 조정해 볼게
                        </span>
                        <span className="text-slate-300">➔</span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <VoteShapeIcon type="no" size={11} /> 어려워
                        </span>
                        <span className="text-slate-300">➔</span>
                        <span className="text-slate-400">초기화</span>
                      </div>
                    </div>

                    <VotingCalendar
                      slots={sortedSlots}
                      votes={roomData.votes || {}}
                      totalMembers={Math.max(1, memberList.length)}
                      timeColorMap={timeColorMap}
                      selectedDate={selectedCalendarDate}
                      onSelectDate={setSelectedCalendarDate}
                      confirmedSlotId={roomData.confirmedSlotId}
                      myMemberId={myMember?.id}
                      onCycleDateVote={handleCycleDateVote}
                      activeTimeFilter={calendarTimeFilter}
                      onChangeTimeFilter={setCalendarTimeFilter}
                    />

                    {/* ⚡ 일괄 투표하기 (모두 좋아요 / 모두 어려워요 / 모두 초기화) */}
                    {sortedSlots.length > 0 && (
                      <div className="bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#2D3142]">
                            ⚡ 일괄 투표하기
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {calendarTimeFilter !== 'all' &&
                            sortedSlots.some((s) => s.time === calendarTimeFilter)
                              ? `${calendarTimeFilter} 시간대 일괄 적용`
                              : '전체 후보 일정 일괄 적용'}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleBulkVote('love')}
                            className="py-2 px-1.5 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE2D9] border border-[#FFB8AD] text-[#C84B39] text-[11px] font-bold flex items-center justify-center gap-1 transition active:scale-[0.97]"
                          >
                            <VoteShapeIcon type="love" size={13} active />
                            <span>모두 좋아요</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBulkVote('no')}
                            className="py-2 px-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-300 text-slate-600 text-[11px] font-bold flex items-center justify-center gap-1 transition active:scale-[0.97]"
                          >
                            <VoteShapeIcon type="no" size={13} active />
                            <span>모두 어려워요</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBulkVote(null)}
                            className="py-2 px-1.5 rounded-xl bg-white hover:bg-[#F5ECE2] border border-[#EDE3D8] text-slate-500 text-[11px] font-bold flex items-center justify-center gap-1 transition active:scale-[0.97]"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>모두 초기화</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 기간으로 날짜 정하기 (모임장 기본 열림 / 참여자 기본 접힘 드롭다운) */}
                    <div className="bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowDateRangeSettings((v) => !v)}
                        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FFF8F2] transition"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                          <span className="text-xs font-bold text-[#2D3142]">
                            📆 기간으로 날짜 정하기
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isHost
                                ? 'bg-[#FFF0EB] text-[#E05A47]'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {isHost ? '모임장 기본 세팅' : '참여자도 세팅 변경 가능'}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 shrink-0">
                          <span>{showDateRangeSettings ? '접기' : '펼쳐보기'}</span>
                          {showDateRangeSettings ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      </button>

                      {showDateRangeSettings && (
                        <div className="px-3 pb-3 pt-1 space-y-2.5 border-t border-[#F3EAE0]">
                          {/* Mode & Weekend Toggles */}
                          <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                            {/* 날짜만 정하기 (시간 없음) vs 시간도 정하기 */}
                            <div className="inline-flex bg-[#F5ECE2]/80 p-0.5 rounded-full">
                              <button
                                type="button"
                                onClick={() => setDateOnlyMode(true)}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                                  dateOnlyMode
                                    ? 'bg-white text-[#FF7E6B] shadow-xs'
                                    : 'text-slate-500 hover:text-[#2D3142]'
                                }`}
                              >
                                📅 날짜만 정하기
                              </button>
                              <button
                                type="button"
                                onClick={() => setDateOnlyMode(false)}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                                  !dateOnlyMode
                                    ? 'bg-white text-[#2D3142] shadow-xs'
                                    : 'text-slate-500 hover:text-[#2D3142]'
                                }`}
                              >
                                ⏰ 시간도 정하기
                              </button>
                            </div>

                            {/* Weekend Include / Exclude Toggle with Clear "현재:" Prefix */}
                            <button
                              type="button"
                              onClick={() => setExcludeWeekends((v) => !v)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                                excludeWeekends
                                  ? 'bg-[#E6FAF8] border-[#7CE3D8] text-[#0D9488]'
                                  : 'bg-white border-[#EDE3D8] text-slate-600'
                              }`}
                            >
                              <span
                                className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                                  excludeWeekends ? 'bg-[#4ECDC4] justify-end' : 'bg-slate-300 justify-start'
                                }`}
                              >
                                <span className="w-3 h-3 rounded-full bg-white shadow-xs block" />
                              </span>
                              <span>{excludeWeekends ? '현재: 주말 제외' : '현재: 주말 포함'}</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                            <input
                              type="date"
                              value={rangeStartDate}
                              onChange={(e) => setRangeStartDate(e.target.value)}
                              className="w-full bg-white border border-[#EDE3D8] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#2D3142] focus:outline-none focus:border-[#4ECDC4]"
                            />
                            <span className="text-xs font-bold text-slate-400">~</span>
                            <input
                              type="date"
                              value={rangeEndDate}
                              onChange={(e) => setRangeEndDate(e.target.value)}
                              className="w-full bg-white border border-[#EDE3D8] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#2D3142] focus:outline-none focus:border-[#4ECDC4]"
                            />
                          </div>

                          {dateOnlyMode ? (
                            <div className="bg-white border border-dashed border-[#EDE3D8] rounded-xl px-3 py-2 text-[11px] text-slate-500">
                              📅 시간대 없이 선택한 <span className="font-bold text-[#FF7E6B]">{rangeDatesList.length}일</span>의 날짜만으로 투표를 만들어요.
                            </div>
                          ) : (
                            /* Multi Time Slots Input + 시간 추가 버튼 */
                            <div className="space-y-1.5">
                              {rangeSlotTimes.map((timeVal, tIdx) => {
                                const ringPal =
                                  CALENDAR_RING_PALETTE[tIdx % CALENDAR_RING_PALETTE.length];
                                const isLast = tIdx === rangeSlotTimes.length - 1;
                                return (
                                  <div key={`range_time_${tIdx}`} className="flex items-center gap-1.5">
                                    <span
                                      className="w-3 h-3 rounded-full border-2 shrink-0"
                                      style={{
                                        borderColor: ringPal.stroke,
                                        backgroundColor: ringPal.fill,
                                      }}
                                      title={`${tIdx + 1}번째 원 테두리 색상`}
                                    />
                                    <input
                                      type="text"
                                      value={timeVal}
                                      onChange={(e) => handleUpdateRangeTime(tIdx, e.target.value)}
                                      onBlur={(e) =>
                                        handleUpdateRangeTime(tIdx, normalizeTimeInputKR(e.target.value))
                                      }
                                      placeholder={
                                        tIdx === 0
                                          ? '예: 1200, 낮 12:00 (숫자 4자리 가능)'
                                          : '예: 1830, 저녁 6:30 (숫자 4자리 가능)'
                                      }
                                      className="flex-1 min-w-0 bg-white border border-[#EDE3D8] rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#4ECDC4]"
                                    />
                                    {rangeSlotTimes.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveRangeTime(tIdx)}
                                        className="p-1.5 rounded-xl bg-white border border-[#EDE3D8] text-slate-400 hover:text-red-400 transition shrink-0"
                                        title="시간 삭제"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                    {isLast && (
                                      <button
                                        type="button"
                                        onClick={handleAddRangeTime}
                                        className="px-2.5 py-1.5 bg-[#FFF0EB] hover:bg-[#FFE2D9] border border-[#FFD6CC] text-[#FF7E6B] text-[11px] font-bold rounded-xl transition shrink-0 inline-flex items-center gap-0.5"
                                      >
                                        <Plus className="w-3 h-3" />
                                        시간 추가
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={handleApplyDateRange}
                            className="w-full py-2 bg-[#2D3142] hover:bg-[#1e2130] text-white text-xs font-bold rounded-xl transition shadow-xs"
                          >
                            {dateOnlyMode
                              ? `이 기간으로 설정해서 투표 만들기 (${rangeDatesList.length}일 · 날짜만)`
                              : `이 기간으로 설정해서 투표 만들기 (${rangeDatesList.length}일 · ${
                                  rangeSlotTimes.filter((t) => t.trim()).length
                                }개 시간대)`}
                          </button>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* 👑 최적 일정 TOP 3 (Default Collapsed Dropdown Toggle) */}
                  <section className="bg-white border border-[#F3EAE0] rounded-3xl shadow-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowTopSlots((v) => !v)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#FFFDF9] transition"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#2D3142]">👑 최적 일정 TOP 3</span>
                        {rankedSlots[0] && rankedSlots[0].score > 0 && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0EB] text-[#E05A47]">
                            1위 {formatDateKR(rankedSlots[0].date)}
                            {rankedSlots[0].time ? ` ${rankedSlots[0].time}` : ''}
                          </span>
                        )}
                      </div>
                      {showTopSlots ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    {showTopSlots && (
                      <div className="px-4 pb-4 space-y-2 border-t border-[#F3EAE0] pt-3">
                        {rankedSlots.slice(0, 3).map((slot, idx) => {
                          const timePal = slot.time
                            ? timeColorMap[slot.time] || CALENDAR_RING_PALETTE[0]
                            : CALENDAR_RING_PALETTE[0];
                          const isConfirmed = roomData.confirmedSlotId === slot.id;
                          return (
                            <div
                              key={slot.id}
                              className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                                idx === 0
                                  ? 'bg-[#FFF9F6] border-[#FFD6CC]'
                                  : 'bg-[#FFFDF9] border-[#EDE3D8]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-sm">
                                    {idx === 0 ? '👑' : idx === 1 ? '🥈' : '🥉'}
                                  </span>
                                  <span className="font-bold text-sm text-[#2D3142]">
                                    {formatDateKR(slot.date)}
                                  </span>
                                  {slot.time && (
                                    <span className="font-bold text-sm" style={{ color: timePal.text }}>
                                      {slot.time}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2.5 mt-1 text-[11px] font-semibold text-slate-500">
                                  <span className="inline-flex items-center gap-1 text-[#E05A47]">
                                    <VoteShapeIcon type="love" size={12} /> {slot.love}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[#B45309]">
                                    <VoteShapeIcon type="ok" size={12} /> {slot.ok}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-slate-400">
                                    <VoteShapeIcon type="no" size={12} /> {slot.no}
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleConfirmSlot(slot.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
                                  isConfirmed
                                    ? 'bg-[#4ECDC4] text-white'
                                    : 'bg-white border border-[#EDE3D8] text-[#2D3142] hover:bg-[#FFF0EB]'
                                }`}
                              >
                                {isConfirmed ? '✓ 확정됨' : '확정'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {/* 📊 투표 진행 상황 (Default Collapsed Dropdown Toggle, below TOP 3) */}
                  <section className="bg-white border border-[#F3EAE0] rounded-3xl shadow-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowHeatmap((v) => !v)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#FFFDF9] transition"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#2D3142]">📊 투표 진행 상황</span>
                        <span className="text-[11px] text-slate-400 font-semibold">
                          참여자별 투표표 한눈에 보기
                        </span>
                      </div>
                      {showHeatmap ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    {showHeatmap && (
                      <div className="px-4 pb-4 pt-2 border-t border-[#F3EAE0] overflow-x-auto">
                        {sortedSlots.length === 0 || memberList.length === 0 ? (
                          <p className="text-xs text-slate-400 text-center py-4">
                            표시할 일정 또는 참여자가 아직 없어요.
                          </p>
                        ) : (
                          <table className="w-full text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-[#F3EAE0]">
                                <th className="py-2 pr-2 text-left text-[11px] font-bold text-slate-400">
                                  일정
                                </th>
                                {memberList.map((m) => {
                                  const meta = memberMetaMap[m.id];
                                  return (
                                    <th key={m.id} className="py-2 px-1 text-center">
                                      <div className="flex flex-col items-center gap-0.5">
                                        <span
                                          className="w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] font-extrabold"
                                          style={{
                                            backgroundColor: meta?.palette?.numBg,
                                            color: meta?.palette?.numText,
                                          }}
                                        >
                                          {meta?.num}
                                        </span>
                                        <span className="text-[10px] font-bold text-[#2D3142] truncate max-w-[44px]">
                                          {m.name}
                                        </span>
                                      </div>
                                    </th>
                                  );
                                })}
                              </tr>
                            </thead>
                            <tbody>
                              {sortedSlots.map((slot) => {
                                const timePal = slot.time
                                  ? timeColorMap[slot.time] || CALENDAR_RING_PALETTE[0]
                                  : CALENDAR_RING_PALETTE[0];
                                const sVotes = roomData.votes?.[slot.id] || {};
                                return (
                                  <tr
                                    key={slot.id}
                                    className="border-b border-[#F3EAE0]/60 last:border-none"
                                  >
                                    <td className="py-2 pr-2 font-semibold text-[#2D3142] whitespace-nowrap">
                                      <div>{formatDateKR(slot.date)}</div>
                                      {slot.time && (
                                        <div
                                          className="text-[10px] font-bold inline-flex items-center gap-1"
                                          style={{ color: timePal.text }}
                                        >
                                          <span
                                            className="w-1.5 h-1.5 rounded-full inline-block"
                                            style={{ backgroundColor: timePal.stroke }}
                                          />
                                          {slot.time}
                                        </div>
                                      )}
                                    </td>
                                    {memberList.map((m) => {
                                      const v = sVotes[m.id];
                                      const isMe = m.id === myMember?.id;
                                      const cycleNext = () => {
                                        if (!isMe) return;
                                        const order = [null, 'love', 'ok', 'no'];
                                        const cur = v || null;
                                        const next = order[(order.indexOf(cur) + 1) % order.length];
                                        handleVoteSlot(slot.id, next);
                                      };
                                      return (
                                        <td key={m.id} className="py-2 px-1 text-center">
                                          <button
                                            type="button"
                                            onClick={cycleNext}
                                            disabled={!isMe}
                                            title={
                                              isMe
                                                ? '클릭해서 내 투표 바로 변경'
                                                : `${m.name}: ${
                                                    v === 'love'
                                                      ? '좋아'
                                                      : v === 'ok'
                                                      ? '조정해 볼게'
                                                      : v === 'no'
                                                      ? '어려워'
                                                      : '미투표'
                                                  }`
                                            }
                                            className={`inline-flex items-center justify-center p-1 rounded-xl ${
                                              isMe ? 'hover:bg-[#FFF0EB] cursor-pointer' : 'cursor-default'
                                            }`}
                                          >
                                            <VoteShapeIcon type={v} size={18} />
                                          </button>
                                        </td>
                                      );
                                    })}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}
                  </section>

                  {/* My Schedule Voting Cards (Default Collapsed Dropdown) */}
                  <section className="bg-white border border-[#F3EAE0] rounded-3xl shadow-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowSlotVoteList((v) => !v)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#FFFDF9] transition"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-sm text-[#2D3142]">
                          ✋ 날짜, 시간 별로 투표하기
                        </span>
                        <span className="text-[11px] text-slate-400 font-semibold shrink-0">
                          {visibleSlots.length}개 후보
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF7E6B] shrink-0">
                        <span>{showSlotVoteList ? '접기' : '투표창 열기'}</span>
                        {showSlotVoteList ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </span>
                    </button>

                    {showSlotVoteList && (
                      <div className="px-4 pb-4 pt-3 border-t border-[#F3EAE0] bg-[#FFFDF9]/50 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-400">
                            날짜·시간별로 개별 투표하거나 후보를 추가·삭제할 수 있어요
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowAddSlot((v) => !v)}
                            className="px-3 py-1.5 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE2D9] border border-[#FFD6CC] text-[#E05A47] text-xs font-bold inline-flex items-center gap-1 shrink-0 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            후보 시간 추가
                          </button>
                        </div>

                        {showAddSlot && (
                          <form
                            onSubmit={handleAddSlot}
                            className="bg-white border border-[#FFD6CC] rounded-2xl p-3.5 shadow-xs space-y-2.5"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input
                                type="date"
                                value={newSlotDate}
                                onChange={(e) => setNewSlotDate(e.target.value)}
                                className="bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#FF7E6B]"
                              />
                              <input
                                type="text"
                                value={newSlotTime}
                                onChange={(e) => setNewSlotTime(e.target.value)}
                                onBlur={(e) => setNewSlotTime(normalizeTimeInputKR(e.target.value))}
                                placeholder="예: 1830, 18:30 (비우면 날짜만 추가)"
                                className="bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#FF7E6B]"
                              />
                            </div>
                            {newSlotTime.trim() && normalizeTimeInputKR(newSlotTime) !== newSlotTime.trim() && (
                              <div className="text-[11px] font-bold text-[#FF7E6B]">
                                ✨ 자동 변환 미리보기: {newSlotTime.trim()} ➔ {normalizeTimeInputKR(newSlotTime)}
                              </div>
                            )}
                            <p className="text-[11px] text-slate-400">
                              💡 예: <span className="font-bold text-slate-600">1830</span> 또는{' '}
                              <span className="font-bold text-slate-600">18:30</span>처럼 숫자 4자리만 써도{' '}
                              <span className="font-bold text-[#FF7E6B]">저녁 6:30</span>으로 자동 전환돼요! (시간을 비우면 날짜만 추가)
                            </p>
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setShowAddSlot(false)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold"
                              >
                                취소
                              </button>
                              <button
                                type="submit"
                                className="px-4 py-1.5 rounded-xl bg-[#FF7E6B] text-white text-xs font-bold"
                              >
                                추가하기
                              </button>
                            </div>
                          </form>
                        )}

                        {visibleSlots.length === 0 ? (
                          <div className="bg-white border border-dashed border-[#EDE3D8] rounded-3xl p-6 text-center text-xs text-slate-400">
                            등록된 후보 일정이 없어요. 위에서 기간을 설정하거나 후보 시간을 추가해 보세요!
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {visibleSlots.map((slot) => {
                              const sVotes = roomData.votes?.[slot.id] || {};
                              const myChoice = myMember ? sVotes[myMember.id] : null;
                              const isExpanded = expandedSlotId === slot.id;
                              const isConfirmed = roomData.confirmedSlotId === slot.id;
                              const timePal = slot.time
                                ? timeColorMap[slot.time] || CALENDAR_RING_PALETTE[0]
                                : CALENDAR_RING_PALETTE[0];

                              const loveIds = Object.keys(sVotes).filter((id) => sVotes[id] === 'love');
                              const okIds = Object.keys(sVotes).filter((id) => sVotes[id] === 'ok');
                              const noIds = Object.keys(sVotes).filter((id) => sVotes[id] === 'no');

                              return (
                                <div
                                  key={slot.id}
                                  className={`bg-white rounded-3xl border shadow-xs overflow-hidden transition ${
                                    isConfirmed ? 'border-[#4ECDC4] ring-1 ring-[#4ECDC4]/40' : 'border-[#F3EAE0]'
                                  }`}
                                >
                                  <div className="p-3.5 space-y-2.5">
                                    <div
                                      onClick={() => setExpandedSlotId(isExpanded ? null : slot.id)}
                                      className="flex items-center justify-between gap-2 cursor-pointer"
                                    >
                                      <div className="min-w-0">
                                        <div className="font-bold text-sm text-[#2D3142] flex items-center gap-1.5 flex-wrap">
                                          <span>{formatDateKR(slot.date)}</span>
                                          {slot.time && (
                                            <span
                                              className="inline-flex items-center gap-1 font-extrabold"
                                              style={{ color: timePal.text }}
                                            >
                                              <span
                                                className="w-2.5 h-2.5 rounded-full border-2 inline-block shrink-0"
                                                style={{
                                                  borderColor: timePal.stroke,
                                                  backgroundColor: timePal.fill,
                                                }}
                                              />
                                              {slot.time}
                                            </span>
                                          )}
                                          {isConfirmed && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E6FAF8] text-[#0F766E]">
                                              확정됨
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex items-center gap-2.5 mt-1 text-[11px] font-semibold text-slate-400">
                                          <span className="inline-flex items-center gap-1 text-[#E05A47]">
                                            <VoteShapeIcon type="love" size={12} /> {loveIds.length}
                                          </span>
                                          <span className="inline-flex items-center gap-1 text-[#B45309]">
                                            <VoteShapeIcon type="ok" size={12} /> {okIds.length}
                                          </span>
                                          <span className="inline-flex items-center gap-1 text-slate-400">
                                            <VoteShapeIcon type="no" size={12} /> {noIds.length}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteSlot(slot.id);
                                          }}
                                          className="p-1.5 rounded-xl text-slate-300 hover:text-red-400 hover:bg-red-50 transition"
                                          title={`${formatDateKR(slot.date)}${slot.time ? ` ${slot.time}` : ''} 삭제`}
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                        <span className="p-1 text-slate-400">
                                          {isExpanded ? (
                                            <ChevronUp className="w-4 h-4" />
                                          ) : (
                                            <ChevronDown className="w-4 h-4" />
                                          )}
                                        </span>
                                      </div>
                                    </div>

                                    {/* 3-Step Cute Shape Vote Buttons */}
                                    <div className="grid grid-cols-3 gap-1.5">
                                      {VOTE_OPTIONS.map((opt) => {
                                        const active = myChoice === opt.key;
                                        const activeStyle =
                                          opt.key === 'love'
                                            ? 'bg-[#FFF0EB] border-[#FF7E6B] text-[#C84B39] shadow-xs'
                                            : opt.key === 'ok'
                                            ? 'bg-[#FFF9E6] border-[#F59E0B] text-[#B45309] shadow-xs'
                                            : 'bg-slate-100 border-slate-400 text-slate-700 shadow-xs';
                                        return (
                                          <button
                                            key={opt.key}
                                            type="button"
                                            onClick={() => handleVoteSlot(slot.id, opt.key)}
                                            className={`py-2 px-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-[0.98] ${
                                              active
                                                ? activeStyle
                                                : 'bg-[#FFFDF9] border-[#EDE3D8] text-slate-500 hover:bg-[#F5ECE2]/60'
                                            }`}
                                          >
                                            <VoteShapeIcon type={opt.key} size={16} active={active} />
                                            <span>{opt.label}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* Expanded Voter Breakdown */}
                                  {isExpanded && (
                                    <div className="bg-[#FFFDF9] border-t border-[#F3EAE0] px-3.5 py-3 space-y-2.5 text-xs">
                                      {[
                                        { key: 'love', label: '좋아', ids: loveIds },
                                        { key: 'ok', label: '조정해 볼게', ids: okIds },
                                        { key: 'no', label: '어려워', ids: noIds },
                                      ].map((grp) => (
                                        <div key={grp.key} className="flex items-start gap-2">
                                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 w-20 shrink-0 pt-0.5">
                                            <VoteShapeIcon type={grp.key} size={13} />
                                            {grp.label}
                                          </span>
                                          <div className="flex flex-wrap gap-1">
                                            {grp.ids.length > 0 ? (
                                              grp.ids.map((uid) => {
                                                const m = roomData.members?.[uid];
                                                const meta = memberMetaMap[uid];
                                                if (!m) return null;
                                                return (
                                                  <MemberBadge
                                                    key={uid}
                                                    num={meta?.num || 1}
                                                    name={m.name}
                                                    palette={meta?.palette}
                                                    size="xxs"
                                                    chip
                                                  />
                                                );
                                              })
                                            ) : (
                                              <span className="text-[11px] text-slate-300">-</span>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                      <div className="pt-1 flex justify-end">
                                        <button
                                          type="button"
                                          onClick={() => handleConfirmSlot(slot.id)}
                                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                                            isConfirmed
                                              ? 'bg-slate-200 text-slate-600'
                                              : 'bg-[#4ECDC4] text-white'
                                          }`}
                                        >
                                          {isConfirmed ? '일정 확정 취소' : '🎉 이 일정으로 확정하기'}
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {activeTab === 'place' && (
                /* ============================================================
                   TAB 2: PLACE VOTING (Open Proposal, Map Links, Live Ranking)
                ============================================================ */
                <div className="space-y-4">
                  {/* Intro Banner */}
                  <section className="bg-white border border-[#F3EAE0] rounded-3xl p-4 shadow-sm space-y-2">
                    <h2 className="font-bold text-base text-[#2D3142]">어디서 무엇을 먹을까요?</h2>
                    <ol className="text-xs text-slate-500 space-y-1 pl-0.5">
                      <li>1. 함께 가고 싶은 장소를 추천해주세요.</li>
                      <li>2. 가고 싶은 곳에 하트를 표시해 주세요.</li>
                      <li>3. 실시간 순위를 확인해요!</li>
                    </ol>
                  </section>

                  {/* Live Ranking Summary */}
                  {rankedPlaces.length > 0 && (
                    <section className="bg-gradient-to-br from-[#FFF9F2] to-[#FFF2EB] border border-[#F8DFD1] rounded-3xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#C84B39]">👑 실시간 장소 순위</span>
                        <span className="text-[11px] text-slate-400 font-semibold">
                          총 {rankedPlaces.length}곳 후보
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {rankedPlaces.slice(0, 3).map((place, idx) => (
                          <div
                            key={place.id}
                            className="bg-white/90 rounded-2xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-extrabold text-sm shrink-0">
                                {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                              </span>
                              <span className="font-bold text-[#2D3142] truncate">{place.name}</span>
                            </div>
                            <span className="inline-flex items-center gap-1 font-extrabold text-[#FF7E6B] shrink-0">
                              <Heart className="w-3.5 h-3.5" filled />
                              {place.votes?.length || 0}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Place Cards */}
                  <div className="space-y-2.5">
                    {rankedPlaces.map((place, idx) => {
                      const votes = place.votes || [];
                      const votedByMe = myMember ? votes.includes(myMember.id) : false;
                      const proposer = roomData.members?.[place.proposerId];
                      const proposerMeta = memberMetaMap[place.proposerId];
                      const mapInfo = parseMapLinkInfo(place.mapUrl);
                      const isConfirmed = roomData.confirmedPlaceId === place.id;
                      const rankLabel =
                        idx === 0 ? '🥇 1위' : idx === 1 ? '🥈 2위' : idx === 2 ? '🥉 3위' : `${idx + 1}위`;

                      return (
                        <div
                          key={place.id}
                          className={`bg-white rounded-3xl p-4 border shadow-xs space-y-2.5 transition ${
                            isConfirmed ? 'border-[#4ECDC4] ring-1 ring-[#4ECDC4]/40' : 'border-[#F3EAE0]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF5EE] text-[#C84B39]">
                                  {rankLabel}
                                </span>
                                {isConfirmed && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E6FAF8] text-[#0F766E]">
                                    확정 장소
                                  </span>
                                )}
                                {proposer && (
                                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-semibold">
                                    <span>제안</span>
                                    <MemberBadge
                                      num={proposerMeta?.num || 1}
                                      name={proposer.name}
                                      palette={proposerMeta?.palette}
                                      size="xxs"
                                      chip
                                    />
                                  </span>
                                )}
                              </div>
                              {/* Place Name (Clean, no icon on the right) */}
                              <h3 className="font-bold text-sm text-[#2D3142]">{place.name}</h3>
                              {place.memo && <p className="text-xs text-slate-500">{place.memo}</p>}
                            </div>

                            {/* Heart Vote Button */}
                            <button
                              type="button"
                              onClick={() => handleTogglePlaceVote(place.id)}
                              className={`px-3 py-2 rounded-2xl border flex items-center gap-1.5 font-extrabold text-xs shrink-0 transition active:scale-95 ${
                                votedByMe
                                  ? 'bg-[#FFF0EB] border-[#FF7E6B] text-[#FF7E6B]'
                                  : 'bg-[#FFFDF9] border-[#EDE3D8] text-slate-400 hover:text-[#FF7E6B]'
                              }`}
                            >
                              <Heart className="w-4 h-4" filled={votedByMe} />
                              <span>{votes.length}</span>
                            </button>
                          </div>

                          {/* Map Link + Actions */}
                          <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {mapInfo && (
                                <a
                                  href={mapInfo.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold transition hover:opacity-85"
                                  style={{ backgroundColor: mapInfo.bg, color: mapInfo.color }}
                                >
                                  <MapPin className="w-3 h-3" />
                                  {mapInfo.label}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleConfirmPlace(place.id)}
                                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition ${
                                  isConfirmed
                                    ? 'bg-[#4ECDC4] text-white'
                                    : 'bg-[#F5ECE2] hover:bg-[#EAE0D3] text-[#2D3142]'
                                }`}
                              >
                                {isConfirmed ? '✓ 확정됨' : '확정'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePlace(place.id)}
                                className="p-1.5 rounded-xl text-slate-300 hover:text-red-400 hover:bg-red-50 transition"
                                title="장소 삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Compact Mini Voter Badges */}
                          {votes.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-[#F3EAE0]/70">
                              {votes.map((uid) => {
                                const m = roomData.members?.[uid];
                                const meta = memberMetaMap[uid];
                                if (!m) return null;
                                return (
                                  <MemberBadge
                                    key={uid}
                                    num={meta?.num || 1}
                                    name={m.name}
                                    palette={meta?.palette}
                                    size="xxs"
                                    chip
                                  />
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* Single-line Dropdown at the VERY BOTTOM: 📍 새 장소 제안하기 */}
                    <div className="bg-white border border-[#F3EAE0] rounded-2xl shadow-xs overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowAddPlaceForm((v) => !v)}
                        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#FFF9F6] transition"
                      >
                        <span className="font-bold text-xs text-[#2D3142] inline-flex items-center gap-1.5">
                          <Plus className="w-3.5 h-3.5 text-[#FF7E6B]" />
                          📍 새 장소 제안하기
                        </span>
                        {showAddPlaceForm ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </button>

                      {showAddPlaceForm && (
                        <form
                          onSubmit={handleAddPlace}
                          className="px-4 pb-4 pt-2 border-t border-[#F3EAE0] bg-[#FFFDF9]/70 space-y-2.5"
                        >
                          <input
                            type="text"
                            value={newPlaceName}
                            onChange={(e) => setNewPlaceName(e.target.value)}
                            placeholder="장소·맛집 이름 (예: 애월 흑돼지 숙성 본점)"
                            className="w-full bg-white border border-[#EDE3D8] rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#FF7E6B]"
                          />
                          <input
                            type="text"
                            value={newPlaceMemo}
                            onChange={(e) => setNewPlaceMemo(e.target.value)}
                            placeholder="추천 이유·메모 (선택)"
                            className="w-full bg-white border border-[#EDE3D8] rounded-2xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#FF7E6B]"
                          />
                          <input
                            type="text"
                            value={newPlaceMapUrl}
                            onChange={(e) => setNewPlaceMapUrl(e.target.value)}
                            placeholder="네이버 지도 또는 다음(카카오) 지도 링크 (선택)"
                            className="w-full bg-white border border-[#EDE3D8] rounded-2xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#4ECDC4]"
                          />
                          <button
                            type="submit"
                            className="w-full py-2.5 bg-[#FF7E6B] hover:bg-[#f06e5b] text-white font-bold text-xs rounded-2xl transition shadow-xs"
                          >
                            + 장소 후보 추가하기
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settlement' && (
                /* ============================================================
                   TAB 3: INFINITE-ROUND DUTCH PAY (100-won unit, no summary tab)
                ============================================================ */
                <div className="space-y-4">
                  {/* Two-Tone Combined Card: Top Deep Slate (Total Spent) + Bottom Pastel Mint (전체 정산 현황) */}
                  <section className="rounded-3xl overflow-hidden shadow-md border border-[#E6E0D8]">
                    {/* Top: Deep Slate Summary */}
                    <div className="bg-[#2D3142] text-white p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-white/70 font-semibold">
                            전체 여행·모임 총 지출 ({(roomData.rounds || []).length}개 차수 · 100원 단위)
                          </div>
                          <div className="font-cute text-3xl mt-0.5 tracking-tight">
                            {formatWon(settlement.totalSpent)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-white/60 font-semibold">1인 평균</div>
                          <div className="text-sm font-extrabold text-[#7CE3D8]">
                            {formatWon(avgPerPerson)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              buildRoomUrl(roomData.code, 'settlement'),
                              '더치페이 바로가기 링크가 복사되었어요! 💸',
                              '💸'
                            )
                          }
                          className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
                        >
                          <LinkIcon className="w-3 h-3" />
                          정산 링크
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQrTargetTab('settlement');
                            setShowQrModal(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
                        >
                          <QrCodeIcon className="w-3 h-3" />
                          QR
                        </button>
                        <button
                          type="button"
                          onClick={openEditProfileModal}
                          className="px-3 py-1.5 rounded-xl bg-[#4ECDC4] hover:bg-[#3cbdb4] text-[#0F3D39] text-[11px] font-extrabold inline-flex items-center gap-1 transition ml-auto"
                        >
                          🏦 {myMember?.account ? '내 계좌 수정' : '내 계좌 등록'}
                        </button>
                      </div>
                    </div>

                    {/* Bottom: Pastel Mint Always-Visible 전체 정산 현황 */}
                    <div className="bg-[#EAF9F6] p-4 space-y-2.5 border-t border-[#C9EFE8]">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-xs text-[#0F766E]">
                          📊 전체 정산 현황 (모두 함께 확인)
                        </h3>
                        <span className="text-[10px] font-semibold text-[#0F766E]/75">
                          입금 완료 시 색깔 표시
                        </span>
                      </div>

                      {receiverStatusList.length === 0 ? (
                        <div className="bg-white/75 rounded-2xl px-3 py-2.5 text-xs text-slate-500 text-center">
                          아직 주고받을 정산 금액이 없어요. 아래 차수에 결제 금액을 입력해 보세요!
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {receiverStatusList.map((grp) => {
                            const receiver = roomData.members?.[grp.receiverId];
                            const rMeta = memberMetaMap[grp.receiverId];
                            const amIReceiver = myMember?.id === grp.receiverId;
                            return (
                              <div
                                key={grp.receiverId}
                                className="bg-white/90 border border-[#CBECE6] rounded-2xl p-3 space-y-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[11px] font-bold text-slate-500">받는 분</span>
                                    <MemberBadge
                                      num={rMeta?.num || 1}
                                      name={receiver?.name || '?'}
                                      palette={rMeta?.palette}
                                      size="xs"
                                      chip
                                    />
                                    <span
                                      className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                                        grp.allReceived
                                          ? 'bg-[#DCFCE7] text-[#15803D]'
                                          : 'bg-slate-100 text-slate-600'
                                      }`}
                                    >
                                      {grp.doneCount}/{grp.totalCount}
                                    </span>
                                  </div>

                                  {grp.isCompleted ? (
                                    <button
                                      type="button"
                                      disabled={!amIReceiver}
                                      onClick={() => handleToggleReceiverComplete(grp.receiverId)}
                                      className="px-2.5 py-1 rounded-xl bg-[#16A34A] text-white text-[11px] font-extrabold shrink-0"
                                    >
                                      🎉 정산완료
                                    </button>
                                  ) : (
                                    amIReceiver && (
                                      <button
                                        type="button"
                                        onClick={() => handleToggleReceiverComplete(grp.receiverId)}
                                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold shrink-0 transition ${
                                          grp.allReceived
                                            ? 'bg-[#2D3142] hover:bg-[#1e2130] text-white shadow-xs'
                                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                        }`}
                                      >
                                        정산완료
                                      </button>
                                    )
                                  )}
                                </div>

                                {/* Senders Status Chips: Grey muted when unpaid -> Pastel colored + ✓ when confirmed */}
                                <div className="flex flex-wrap gap-1.5">
                                  {grp.transfers.map((tr) => {
                                    const sender = roomData.members?.[tr.from];
                                    const sMeta = memberMetaMap[tr.from];
                                    const isPaid = Boolean(roomData.settledTransfers?.[tr.key]);
                                    return (
                                      <div
                                        key={tr.key}
                                        className="inline-flex items-center gap-1"
                                        title={
                                          isPaid
                                            ? `${sender?.name}: ${formatWon(tr.amount)} 입금 확인됨`
                                            : `${sender?.name}: ${formatWon(tr.amount)} 입금 대기 중`
                                        }
                                      >
                                        <MemberBadge
                                          num={sMeta?.num || 1}
                                          name={`${sender?.name || '?'} ${formatWon(tr.amount)}`}
                                          palette={sMeta?.palette}
                                          size="xs"
                                          chip
                                          muted={!isPaid}
                                          checked={isPaid}
                                        />
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </section>

                  {/* 💳 바로 입금하기 (Current User Personal Only) */}
                  {myMember && (
                    <section className="bg-white border border-[#F3EAE0] rounded-3xl p-4 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-[#2D3142]">
                            {myIncomingTransfers.length > 0 && myOutgoingTransfers.length === 0
                              ? '💰 내가 받을 돈'
                              : '💳 바로 입금하기'}
                          </span>
                          <MemberBadge
                            num={memberMetaMap[myMember.id]?.num || 1}
                            name={myMember.name}
                            palette={memberMetaMap[myMember.id]?.palette}
                            size="xxs"
                            chip
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400">내 정산 내역</span>
                      </div>

                      {myOutgoingTransfers.length === 0 && myIncomingTransfers.length === 0 ? (
                        <div className="bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl p-3.5 text-center text-xs font-semibold text-slate-500">
                          🎉 주고받을 금액이 딱 맞아요! (0원)
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {/* CASE A: Sending money (지훈, 서연, 현우 등) */}
                          {myOutgoingTransfers.map((tr) => {
                            const receiver = roomData.members?.[tr.to];
                            const rMeta = memberMetaMap[tr.to];
                            const isSent = Boolean(roomData.settledTransfers?.[tr.key]);
                            const bankAcc = [receiver?.bank, receiver?.account].filter(Boolean).join(' ');
                            const bankCopyPayload = [
                              receiver?.name || '',
                              bankAcc || '계좌 미등록',
                              `${roundTo100(tr.amount).toLocaleString('ko-KR')}원`,
                            ].join(' ');

                            return (
                              <div
                                key={tr.key}
                                className={`rounded-2xl p-3.5 border space-y-2.5 ${
                                  isSent
                                    ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                                    : 'bg-[#FFFDF9] border-[#F3EAE0]'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-[11px] font-bold text-slate-400">받는 분</span>
                                      <MemberBadge
                                        num={rMeta?.num || 1}
                                        name={receiver?.name || '?'}
                                        palette={rMeta?.palette}
                                        size="xs"
                                        chip
                                      />
                                    </div>
                                    {bankAcc ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          copyText(receiver.account, '계좌번호가 복사되었어요! 🏦', '🏦')
                                        }
                                        className="text-xs font-bold text-slate-600 hover:text-[#2D3142] inline-flex items-center gap-1 underline decoration-dotted"
                                        title="클릭해 계좌번호만 복사"
                                      >
                                        <span>{bankAcc}</span>
                                        <Copy className="w-3 h-3 text-slate-400" />
                                      </button>
                                    ) : (
                                      <div className="text-[11px] text-slate-400">
                                        받는 분이 아직 계좌를 등록하지 않았어요
                                      </div>
                                    )}
                                  </div>

                                  <div className="text-right shrink-0">
                                    <div className="text-[10px] font-bold text-slate-400">보낼 금액</div>
                                    <div className="font-cute text-xl text-[#FF7E6B]">
                                      {formatWon(tr.amount)}
                                    </div>
                                  </div>
                                </div>

                                {/* Copy Bank Transfer Info Button */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyText(
                                      bankCopyPayload,
                                      '입금정보(이름·계좌·금액)가 복사되었어요! 은행 앱을 실행해 붙여넣으세요 💳',
                                      '💳'
                                    )
                                  }
                                  className="w-full py-2.5 px-3 rounded-xl bg-[#2D3142] hover:bg-[#1f2230] text-white text-xs font-bold flex flex-col items-center justify-center gap-0.5 transition text-center"
                                >
                                  <span className="inline-flex items-center justify-center gap-1.5 flex-wrap">
                                    <Copy className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      입금정보 복사 ({receiver?.name}계좌번호 · {formatWon(tr.amount)})
                                    </span>
                                  </span>
                                  <span className="text-[11px] font-semibold text-white/80">
                                    누른 후 은행앱을 실행하세요.
                                  </span>
                                </button>

                                {/* 송금확인 버튼 + 눈에 띄는 안내 문구 */}
                                <div
                                  className={`flex items-center gap-3 flex-wrap rounded-2xl p-2.5 border transition ${
                                    isSent
                                      ? 'bg-[#DCFCE7]/70 border-[#86EFAC]'
                                      : 'bg-[#FFF0EB] border-[#FFB8AD]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSettledTransfer(tr.key)}
                                    className={`px-5 py-3 rounded-2xl text-sm font-extrabold inline-flex items-center justify-center gap-2 transition active:scale-[0.97] shrink-0 shadow-sm ${
                                      isSent
                                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                                        : 'bg-[#FF7E6B] hover:bg-[#f06e5b] text-white'
                                    }`}
                                  >
                                    <Check className="w-4 h-4" />
                                    {isSent ? '송금확인 완료' : '송금확인'}
                                  </button>
                                  <span
                                    className={`text-xs sm:text-[13px] font-extrabold leading-snug flex-1 min-w-[160px] ${
                                      isSent ? 'text-[#15803D]' : 'text-[#C84B39]'
                                    }`}
                                  >
                                    {isSent
                                      ? `✅ ${receiver?.name}님 화면에 입금 확인이 표시되었어요!`
                                      : '👈 송금 후 송금확인 버튼을 꼭 눌러주세요!'}
                                  </span>
                                </div>
                              </div>
                            );
                          })}

                          {/* CASE B: Receiving money only (민지 등 — 입금정보 복사 없이 깔끔하게 받을 돈 + 입금 확인 표시만!) */}
                          {myIncomingTransfers.length > 0 && (
                            <div className="space-y-2">
                              {myIncomingTransfers.map((tr) => {
                                const sender = roomData.members?.[tr.from];
                                const sMeta = memberMetaMap[tr.from];
                                const isConfirmed = Boolean(roomData.settledTransfers?.[tr.key]);
                                return (
                                  <div
                                    key={tr.key}
                                    className={`rounded-2xl px-3.5 py-3 border flex items-center justify-between gap-2 ${
                                      isConfirmed
                                        ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                                        : 'bg-[#FFFDF9] border-[#F3EAE0]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <MemberBadge
                                        num={sMeta?.num || 1}
                                        name={sender?.name || '?'}
                                        palette={sMeta?.palette}
                                        size="xs"
                                        chip
                                        muted={!isConfirmed}
                                        checked={isConfirmed}
                                      />
                                      <span className="font-extrabold text-sm text-[#2D3142]">
                                        {formatWon(tr.amount)}
                                      </span>
                                    </div>
                                    <span
                                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${
                                        isConfirmed
                                          ? 'bg-[#DCFCE7] text-[#15803D]'
                                          : 'bg-slate-100 text-slate-400'
                                      }`}
                                    >
                                      {isConfirmed ? '✅ 입금 확인' : '⏳ 송금 대기'}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* 🧾 간단정산내역 (Formula breakdown below transfer info) */}
                          {mySimpleFormula && (
                            <div className="bg-[#FFF9F4] border border-[#F3E5D8] rounded-2xl px-3.5 py-2.5 space-y-1">
                              <div className="text-[11px] font-extrabold text-[#B45309]">
                                🧾 간단정산내역
                              </div>
                              <div className="text-xs font-semibold text-[#2D3142] leading-relaxed break-keep">
                                {mySimpleFormula.expr}{' '}
                                <span className="font-extrabold text-[#FF7E6B]">
                                  = {formatWon(Math.abs(mySimpleFormula.netPayable))}
                                  {mySimpleFormula.netPayable < 0
                                    ? ' (받을 금액)'
                                    : mySimpleFormula.netPayable > 0
                                    ? ' (보낼 금액)'
                                    : ''}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  )}

                  {/* Infinite Rounds List (No tabs — direct clean 차수별 입력·정산) */}
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-bold text-sm text-[#2D3142]">
                        🧾 차수별 내역 ({(roomData.rounds || []).length}개 차수)
                      </h2>
                      <button
                        type="button"
                        onClick={handleAddRound}
                        className="px-3 py-1.5 rounded-xl bg-[#FF7E6B] hover:bg-[#f06e5b] text-white text-xs font-bold inline-flex items-center gap-1 shadow-xs transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {(roomData.rounds || []).length + 1}차 추가
                      </button>
                    </div>

                    {(roomData.rounds || []).map((round, rIdx) => {
                      const calc = settlement.perRoundDetails[round.id] || calculateRoundShares(round, memberIds);
                      const isExpanded = Boolean(expandedRoundIds[round.id]);
                      const showSingleSummary = Boolean(individualSummaryRoundIds[round.id]);
                      const payer = roomData.members?.[round.payerId];
                      const payerMeta = memberMetaMap[round.payerId];
                      const myShare = myMember ? calc.shares[myMember.id] || 0 : 0;
                      const amIExcluded = myMember ? (round.excludedIds || []).includes(myMember.id) : false;

                      return (
                        <div
                          key={round.id}
                          className="bg-white border border-[#F3EAE0] rounded-3xl shadow-xs overflow-hidden"
                        >
                          {/* Round Card Header (Collapsed shows current user's share + Delete + 세부내역보기) */}
                          <div className="p-4 flex items-center justify-between gap-2">
                            <div
                              onClick={() =>
                                setExpandedRoundIds((prev) => ({ ...prev, [round.id]: !isExpanded }))
                              }
                              className="min-w-0 flex-1 cursor-pointer"
                            >
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF0EB] text-[#E05A47]">
                                  {rIdx + 1}차
                                </span>
                                <span className="font-bold text-sm text-[#2D3142] truncate">
                                  {round.title}
                                </span>
                                {(round.receipts?.length || 0) > 0 && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#F5ECE2] text-slate-600">
                                    🧾 {round.receipts.length}
                                  </span>
                                )}
                              </div>

                              {!isExpanded ? (
                                <div className="mt-1.5 text-xs font-bold flex items-center gap-1.5 flex-wrap">
                                  {myMember ? (
                                    amIExcluded ? (
                                      <span className="text-slate-400">내 몫: 이번 차수 제외 (0원)</span>
                                    ) : myShare < 0 ? (
                                      <span className="text-[#0284C7]">
                                        내 몫: {formatWon(myShare)} (받을 금액)
                                      </span>
                                    ) : (
                                      <span className="text-[#2D3142]">
                                        내가 낼 금액:{' '}
                                        <span className="text-[#FF7E6B] font-extrabold">
                                          {formatWon(myShare)}
                                        </span>
                                      </span>
                                    )
                                  ) : (
                                    <span className="text-slate-500">
                                      총 결제 {formatWon(calc.totalAmount)}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="mt-1 text-[11px] text-slate-400 font-semibold flex items-center gap-2">
                                  <span>총 {formatWon(calc.totalAmount)}</span>
                                  {payer && <span>· 결제 {payer.name}</span>}
                                </div>
                              )}
                            </div>

                            {/* Delete Button + 세부내역보기 Dropdown Button right next to it */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleDeleteRound(round.id)}
                                className="p-1.5 rounded-xl text-slate-300 hover:text-red-400 hover:bg-red-50 transition"
                                title="이 차수 삭제"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedRoundIds((prev) => ({
                                    ...prev,
                                    [round.id]: !isExpanded,
                                  }))
                                }
                                className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] hover:bg-[#F5ECE2] border border-[#EDE3D8] text-[11px] font-bold text-[#2D3142] inline-flex items-center gap-1 transition"
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp className="w-3.5 h-3.5" />
                                    <span>접기</span>
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="w-3.5 h-3.5" />
                                    <span>세부내역보기</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Expanded Round Details */}
                          {isExpanded && (
                            <div className="px-4 pb-4 pt-3 border-t border-[#F3EAE0] bg-[#FFFDF9]/60 space-y-3.5">
                              {/* Round Title */}
                              <div>
                                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                                  차수 이름
                                </label>
                                <input
                                  type="text"
                                  value={round.title}
                                  onChange={(e) =>
                                    updateRoundById(round.id, (r) => ({ ...r, title: e.target.value }))
                                  }
                                  placeholder="예: 1차 고깃집, 2차 카페, 숙소 예약"
                                  className="w-full bg-white border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#FF7E6B]"
                                />
                              </div>

                              {/* Payer (LEFT) & Total Payment Amount (RIGHT, supports negative -) */}
                              <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                                    결제한 사람
                                  </label>
                                  <select
                                    value={round.payerId || ''}
                                    onChange={(e) =>
                                      updateRoundById(round.id, (r) => ({
                                        ...r,
                                        payerId: e.target.value,
                                      }))
                                    }
                                    className="w-full bg-white border border-[#EDE3D8] rounded-xl px-2.5 py-2 text-xs font-bold text-[#2D3142] focus:outline-none focus:border-[#4ECDC4]"
                                  >
                                    <option value="">선택</option>
                                    {memberList.map((m) => (
                                      <option key={m.id} value={m.id}>
                                        {memberMetaMap[m.id]?.num}. {m.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                                    총 결제금액 (음수 - 가능)
                                  </label>
                                  <div className="relative">
                                    <input
                                      type="text"
                                      inputMode="numeric"
                                      value={round.amount === 0 ? '' : String(round.amount)}
                                      onChange={(e) => {
                                        const raw = e.target.value;
                                        if (raw === '' || raw === '-') {
                                          updateRoundById(round.id, (r) => ({
                                            ...r,
                                            amount: raw === '-' ? '-' : 0,
                                          }));
                                          return;
                                        }
                                        const cleaned = parseInt(raw.replace(/[^0-9-]/g, ''), 10);
                                        if (!Number.isNaN(cleaned)) {
                                          updateRoundById(round.id, (r) => ({
                                            ...r,
                                            amount: cleaned,
                                          }));
                                        }
                                      }}
                                      placeholder="0"
                                      className="w-full bg-white border border-[#EDE3D8] rounded-xl pl-3 pr-7 py-2 text-xs font-extrabold text-right text-[#2D3142] focus:outline-none focus:border-[#FF7E6B]"
                                    />
                                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                                      원
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* 🧾 Receipt Attachment Section */}
                              <div className="bg-white border border-[#EDE3D8] rounded-2xl p-3 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1">
                                    <Receipt className="w-3.5 h-3.5 text-[#FF7E6B]" />
                                    영수증 사진 ({round.receipts?.length || 0}장)
                                  </span>
                                  <label className="px-2.5 py-1 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE2D9] text-[#C84B39] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition">
                                    <Camera className="w-3 h-3" />
                                    영수증 첨부
                                    <input
                                      type="file"
                                      accept="image/*"
                                      multiple
                                      className="hidden"
                                      onChange={(e) => {
                                        handleUploadReceipt(round.id, e.target.files);
                                        e.target.value = '';
                                      }}
                                    />
                                  </label>
                                </div>
                                {(round.receipts?.length || 0) > 0 && (
                                  <div className="flex gap-2 overflow-x-auto pb-1">
                                    {round.receipts.map((rc) => (
                                      <div
                                        key={rc.id}
                                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#EDE3D8] shrink-0 group"
                                      >
                                        <img
                                          src={rc.dataUrl}
                                          alt={rc.name || '영수증'}
                                          onClick={() => setPreviewReceipt(rc)}
                                          className="w-full h-full object-cover cursor-pointer"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteReceipt(round.id, rc.id)}
                                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-500 transition"
                                          title="영수증 삭제"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Per-Member Split & Manual Adjustment Section */}
                              <div className="bg-white border border-[#EDE3D8] rounded-2xl p-3 space-y-2.5">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <span className="text-[11px] font-bold text-slate-600">
                                    참여자별 정산 금액 (이름 클릭 시 제외/참여)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleResetRoundSplit(round.id)}
                                    className="px-2.5 py-1 rounded-xl bg-[#F5ECE2] hover:bg-[#EAE0D3] text-[#2D3142] text-[10px] font-bold inline-flex items-center gap-1 transition"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    1/N 초기화
                                  </button>
                                </div>

                                {/* Diff Status Banner */}
                                <div
                                  className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl flex items-center justify-between ${
                                    calc.diff === 0
                                      ? 'bg-[#F0FDF4] text-[#15803D]'
                                      : 'bg-[#FFF0EB] text-[#C84B39]'
                                  }`}
                                >
                                  <span>
                                    {calc.diff === 0
                                      ? '✅ 합계 딱 맞음'
                                      : calc.diff > 0
                                      ? `⚠️ 총 결제금액보다 ${formatWon(calc.diff)} 초과`
                                      : `⚠️ 총 결제금액보다 ${formatWon(Math.abs(calc.diff))} 부족`}
                                  </span>
                                  <span>배분 합계 {formatWon(calc.allocatedSum)}</span>
                                </div>

                                {/* Member Rows */}
                                <div className="space-y-2">
                                  {memberList.map((m) => {
                                    const meta = memberMetaMap[m.id];
                                    const isExcluded = (round.excludedIds || []).includes(m.id);
                                    const hasManual =
                                      round.manualAmounts &&
                                      round.manualAmounts[m.id] !== undefined &&
                                      round.manualAmounts[m.id] !== '';
                                    const rawManualVal = hasManual ? round.manualAmounts[m.id] : null;
                                    const share = calc.shares[m.id] || 0;
                                    const isNegative = !isExcluded && share < 0;

                                    return (
                                      <div
                                        key={m.id}
                                        className={`rounded-2xl p-2.5 border space-y-2 transition ${
                                          isExcluded
                                            ? 'bg-slate-50 border-slate-200 opacity-65'
                                            : isNegative
                                            ? 'bg-[#F0F9FF] border-[#BAE6FD]'
                                            : 'bg-[#FFFDF9] border-[#F3EAE0]'
                                        }`}
                                      >
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                          <div className="flex items-center gap-1 min-w-0">
                                            <button
                                              type="button"
                                              onClick={() => handleToggleExcludeMember(round.id, m.id)}
                                              className="rounded-full transition active:scale-95"
                                              title={isExcluded ? '클릭해 이번 차수에 포함' : '클릭해 이번 차수에서 제외'}
                                            >
                                              <MemberBadge
                                                num={meta?.num || 1}
                                                name={m.name}
                                                palette={meta?.palette}
                                                size="xs"
                                                chip
                                                muted={isExcluded}
                                              />
                                            </button>
                                            {m.isExtra && (
                                              <button
                                                type="button"
                                                onClick={() => handleDeleteExtraMember(m.id)}
                                                className="p-0.5 rounded-full text-slate-300 hover:text-red-400 transition"
                                                title="추가된 인원 삭제"
                                              >
                                                <X className="w-3 h-3" />
                                              </button>
                                            )}
                                            {isExcluded && (
                                              <span className="text-[10px] font-bold text-slate-400 ml-0.5">
                                                제외됨 (0원)
                                              </span>
                                            )}
                                            {isNegative && (
                                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1]">
                                                받을 금액
                                              </span>
                                            )}
                                          </div>

                                          {!isExcluded && (
                                            <div className="flex items-center gap-1 ml-auto">
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  handleStepManualAmount(round.id, m.id, share, -1000)
                                                }
                                                className="w-6 h-6 rounded-lg bg-white border border-[#EDE3D8] hover:bg-[#F5ECE2] text-slate-500 flex items-center justify-center transition"
                                                title="-1,000원"
                                              >
                                                <Minus className="w-3 h-3" />
                                              </button>
                                              <div className="relative w-24">
                                                <input
                                                  type="text"
                                                  inputMode="numeric"
                                                  value={
                                                    rawManualVal === '-'
                                                      ? '-'
                                                      : String(hasManual ? rawManualVal : share)
                                                  }
                                                  onChange={(e) =>
                                                    handleManualAmountChange(
                                                      round.id,
                                                      m.id,
                                                      e.target.value
                                                    )
                                                  }
                                                  className={`w-full rounded-lg border pl-2 pr-5 py-1 text-xs font-extrabold text-right focus:outline-none ${
                                                    isNegative
                                                      ? 'bg-white border-[#7DD3FC] text-[#0369A1]'
                                                      : hasManual
                                                      ? 'bg-[#FFF9EB] border-[#F59E0B] text-[#B45309]'
                                                      : 'bg-white border-[#EDE3D8] text-[#2D3142]'
                                                  }`}
                                                />
                                                <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                                                  원
                                                </span>
                                              </div>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  handleStepManualAmount(round.id, m.id, share, 1000)
                                                }
                                                className="w-6 h-6 rounded-lg bg-white border border-[#EDE3D8] hover:bg-[#F5ECE2] text-slate-500 flex items-center justify-center transition"
                                                title="+1,000원"
                                              >
                                                <Plus className="w-3 h-3" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  handleToggleLockMember(round.id, m.id, share)
                                                }
                                                className={`p-1.5 rounded-lg border transition ${
                                                  hasManual
                                                    ? 'bg-[#FFF4CE] border-[#F59E0B] text-[#B45309]'
                                                    : 'bg-white border-[#EDE3D8] text-slate-400 hover:text-[#2D3142]'
                                                }`}
                                                title={hasManual ? '수기 고정 해제' : '현재 금액 고정'}
                                              >
                                                {hasManual ? (
                                                  <Lock className="w-3.5 h-3.5" />
                                                ) : (
                                                  <Unlock className="w-3.5 h-3.5" />
                                                )}
                                              </button>
                                            </div>
                                          )}
                                        </div>

                                        {/* Manual Lock Reason Input */}
                                        {!isExcluded && hasManual && (
                                          <input
                                            type="text"
                                            value={round.manualReasons?.[m.id] || ''}
                                            onChange={(e) =>
                                              handleManualReasonChange(
                                                round.id,
                                                m.id,
                                                e.target.value
                                              )
                                            }
                                            placeholder="🔒 수기 고정 사유 입력 (예: 술 안 마심, 예약금 선결제 차감)"
                                            className="w-full bg-white border border-[#FDE08B] rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-[#2D3142] focus:outline-none focus:border-[#F59E0B]"
                                          />
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>

                                {/* Add Extra Member Inside This Round */}
                                <form
                                  onSubmit={(e) => handleAddExtraMember(e, round.id)}
                                  className="pt-2 border-t border-[#F3EAE0] flex items-center gap-1.5"
                                >
                                  <input
                                    type="text"
                                    value={roundExtraMemberInputs[round.id] || ''}
                                    onChange={(e) =>
                                      setRoundExtraMemberInputs((prev) => ({
                                        ...prev,
                                        [round.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="이 차수 정산에 참여자 추가 (이름 입력)"
                                    maxLength={12}
                                    className="flex-1 min-w-0 bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#4ECDC4]"
                                  />
                                  <button
                                    type="submit"
                                    className="px-3 py-1.5 bg-[#4ECDC4] hover:bg-[#3cbdb4] text-white text-[11px] font-bold rounded-xl shrink-0 transition"
                                  >
                                    + 참여자 추가
                                  </button>
                                </form>
                              </div>

                              {/* Single Round Settlement Summary Toggle & Copy */}
                              <div className="pt-2 border-t border-[#F3EAE0] flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setIndividualSummaryRoundIds((prev) => ({
                                      ...prev,
                                      [round.id]: !showSingleSummary,
                                    }))
                                  }
                                  className="text-[11px] font-bold text-[#0F766E] hover:underline"
                                >
                                  {showSingleSummary ? '이 차수 정산 접기' : '💸 이 차수만 정산 보기'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopySingleRoundText(round, rIdx)}
                                  className="px-2.5 py-1 rounded-xl bg-white border border-[#EDE3D8] text-[11px] font-bold text-slate-600 hover:bg-[#F5ECE2] inline-flex items-center gap-1"
                                >
                                  <Copy className="w-3 h-3" />
                                  이 차수 복사
                                </button>
                              </div>

                              {showSingleSummary && (() => {
                                const singleCalc = calculateSettlement([round], memberIds);
                                return (
                                  <div className="bg-[#EAF9F6] border border-[#CBECE6] rounded-2xl p-3 space-y-1.5 text-xs">
                                    <div className="font-bold text-[#0F766E]">
                                      {rIdx + 1}차 ({round.title}) 단독 정산
                                    </div>
                                    {singleCalc.transfers.length === 0 ? (
                                      <div className="text-[11px] text-slate-500">
                                        주고받을 금액이 없습니다.
                                      </div>
                                    ) : (
                                      singleCalc.transfers.map((tr) => {
                                        const fM = roomData.members?.[tr.from];
                                        const tM = roomData.members?.[tr.to];
                                        const reason = round.manualReasons?.[tr.from];
                                        return (
                                          <div
                                            key={tr.key}
                                            className="flex items-center justify-between gap-2 bg-white/80 rounded-xl px-2.5 py-1.5"
                                          >
                                            <span className="font-semibold text-[#2D3142]">
                                              {fM?.name} ➔ {tM?.name}
                                              {reason && (
                                                <span className="text-[10px] text-slate-400 ml-1">
                                                  ({reason})
                                                </span>
                                              )}
                                            </span>
                                            <span className="font-extrabold text-[#FF7E6B]">
                                              {formatWon(tr.amount)}
                                            </span>
                                          </div>
                                        );
                                      })
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* Add Infinite Round Big Button */}
                    <button
                      type="button"
                      onClick={handleAddRound}
                      className="w-full py-3 rounded-2xl border-2 border-dashed border-[#E2D6C8] hover:border-[#FF7E6B] hover:bg-[#FFF8F5] text-xs font-bold text-slate-500 hover:text-[#FF7E6B] transition flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      {(roomData.rounds || []).length + 1}차 추가하기 (여행용 무한 추가)
                    </button>

                    {/* Copy Full Kakao Settlement Button */}
                    <button
                      type="button"
                      onClick={handleCopyFullSettlementText}
                      className="w-full py-3.5 rounded-2xl bg-[#FEE500] hover:bg-[#f5dc00] text-[#3C1E1E] font-extrabold text-sm shadow-sm transition flex items-center justify-center gap-2"
                    >
                      <Share2 className="w-4 h-4" />
                      카톡 전체 정산서 복사하기
                    </button>
                  </section>
                </div>
              )}
            </main>
          </div>
        )}
      </div>

      {/* ====================================================================
         MODAL 1: PROFILE & BANK ACCOUNT EDIT MODAL (Participant switching disabled)
      ==================================================================== */}
      {showProfileModal && currentRoomCode && roomData && (
        <div
          onClick={() => setShowProfileModal(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#2D3142]">
                {myMember ? '👤 내 프로필 · 정산 계좌 설정' : '👋 참여자 입장'}
              </h3>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Edit Current Profile or Register New */}
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">이름 *</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="예: 민지"
                  maxLength={12}
                  className="w-full bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-[#FF7E6B]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  내 파스텔 색상 선택
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {PASTEL_PALETTE.map((pal, idx) => (
                    <button
                      key={pal.name}
                      type="button"
                      onClick={() => setProfileColorIdx(idx)}
                      title={pal.name}
                      className={`h-8 rounded-xl border-2 flex items-center justify-center transition ${
                        profileColorIdx === idx ? 'scale-105 ring-2 ring-[#2D3142]' : ''
                      }`}
                      style={{ backgroundColor: pal.bg, borderColor: pal.border }}
                    >
                      <span
                        className="w-4 h-4 rounded-full text-[10px] font-extrabold flex items-center justify-center"
                        style={{ backgroundColor: pal.numBg, color: pal.numText }}
                      >
                        {idx + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">
                  🏦 정산받을 계좌 (선택)
                </label>
                <div className="grid grid-cols-5 gap-2">
                  <input
                    type="text"
                    value={profileBank}
                    onChange={(e) => setProfileBank(e.target.value)}
                    placeholder="은행명"
                    className="col-span-2 bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#4ECDC4]"
                  />
                  <input
                    type="text"
                    value={profileAccount}
                    onChange={(e) => setProfileAccount(e.target.value)}
                    placeholder="계좌번호 입력"
                    className="col-span-3 bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#4ECDC4]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#2D3142] hover:bg-[#1f2230] text-white font-bold text-xs transition shadow-sm"
              >
                {myMember ? '프로필 저장하기' : '모임 입장하기'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
         MODAL 2: SHARE & QR MODAL (초대코드 · 일정링크 · 정산링크 · QR 보기/저장)
      ==================================================================== */}
      {showQrModal && currentRoomCode && (
        <div
          onClick={() => setShowQrModal(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-xl space-y-4 text-center max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#2D3142] inline-flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-[#FF7E6B]" />
                모여라 초대 · 공유
              </h3>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. 초대코드명 복사 */}
            <div className="bg-[#FFF9F5] border border-[#F8E2D4] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="text-left min-w-0">
                <div className="text-[10px] font-bold text-slate-400">초대 코드명</div>
                <div className="font-extrabold text-base text-[#FF7E6B] tracking-wide truncate">
                  {currentRoomCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText(currentRoomCode, `초대코드(${currentRoomCode})가 복사되었어요!`, '🔑')
                }
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FFF0EB] border border-[#FFD6CC] text-[#E05A47] text-xs font-bold inline-flex items-center gap-1 shrink-0 transition"
              >
                <Copy className="w-3.5 h-3.5" />
                코드 복사
              </button>
            </div>

            {/* 2. 일정링크 / 정산링크 바로 복사 */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  copyText(
                    buildRoomUrl(currentRoomCode, 'schedule'),
                    '일정 투표 링크가 복사되었어요! 🔗',
                    '🔗'
                  )
                }
                className="py-2.5 px-3 rounded-2xl bg-[#FFF0EB] hover:bg-[#FFE2D9] border border-[#FFD6CC] text-[#C84B39] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <LinkIcon className="w-3.5 h-3.5 shrink-0" />
                일정 링크 복사
              </button>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    buildRoomUrl(currentRoomCode, 'settlement'),
                    '더치페이 바로가기 링크가 복사되었어요! 💸',
                    '💸'
                  )
                }
                className="py-2.5 px-3 rounded-2xl bg-[#EAF9F6] hover:bg-[#D5F5EF] border border-[#BFECE4] text-[#0F766E] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Wallet className="w-3.5 h-3.5 shrink-0" />
                정산 링크 복사
              </button>
            </div>

            {/* 3. QR 코드 보기 & 다운로드 */}
            <div className="space-y-2.5 pt-1 border-t border-[#F3EAE0]">
              <div className="grid grid-cols-2 gap-1 bg-[#F5ECE2] p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setQrTargetTab('schedule')}
                  className={`py-1.5 rounded-xl text-xs font-bold transition ${
                    qrTargetTab === 'schedule' ? 'bg-white text-[#FF7E6B] shadow-xs' : 'text-slate-500'
                  }`}
                >
                  🗓️ 일정투표 QR
                </button>
                <button
                  type="button"
                  onClick={() => setQrTargetTab('settlement')}
                  className={`py-1.5 rounded-xl text-xs font-bold transition ${
                    qrTargetTab === 'settlement' ? 'bg-white text-[#0F766E] shadow-xs' : 'text-slate-500'
                  }`}
                >
                  💸 더치페이 QR
                </button>
              </div>

              <div className="bg-[#FFFDF9] border border-[#F3EAE0] rounded-3xl p-4 space-y-2">
                <QrCodeSvg value={buildRoomUrl(currentRoomCode, qrTargetTab)} size={190} />
                <div className="pt-1">
                  <div className="text-xs font-bold text-[#2D3142] truncate">
                    {roomData?.title || '모여라 모임방'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {qrTargetTab === 'settlement'
                      ? '스캔하면 바로 더치페이로 연결돼요'
                      : '스캔하면 바로 일정 투표로 연결돼요'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  disabled={isDownloadingQr}
                  className="py-2.5 px-3 rounded-2xl bg-[#2D3142] hover:bg-[#1f2230] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isDownloadingQr ? '저장 중...' : 'QR 저장하기'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      buildRoomUrl(currentRoomCode, qrTargetTab),
                      qrTargetTab === 'settlement'
                        ? '더치페이 바로가기 링크가 복사되었어요! 💸'
                        : '일정 투표 링크가 복사되었어요! 🔗',
                      '🔗'
                    )
                  }
                  className="py-2.5 px-3 rounded-2xl bg-[#F5ECE2] hover:bg-[#EAE0D3] text-[#2D3142] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  이 QR 링크 복사
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
         MODAL 3: RECEIPT FULLSCREEN PREVIEW
      ==================================================================== */}
      {previewReceipt && (
        <div
          onClick={() => setPreviewReceipt(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-3 max-w-md w-full space-y-2 shadow-2xl"
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#2D3142] truncate">
                🧾 {previewReceipt.name || '영수증 미리보기'}
              </span>
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewReceipt.dataUrl}
              alt={previewReceipt.name}
              className="w-full max-h-[72vh] object-contain rounded-2xl bg-[#FFFDF9]"
            />
          </div>
        </div>
      )}

      {/* ====================================================================
         MODAL 4: QR SCANNER MODAL (참여자로 모임 참가하기 -> QR로 시작하기)
      ==================================================================== */}
      {showQrScannerModal && (
        <div
          onClick={() => setShowQrScannerModal(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#2D3142] inline-flex items-center gap-1.5">
                <QrCodeIcon className="w-4 h-4 text-[#0F766E]" />
                QR로 모임 참가하기
              </h3>
              <button
                type="button"
                onClick={() => setShowQrScannerModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-[#1E2230] aspect-square flex items-center justify-center">
              {qrCameraStatus === 'scanning' ? (
                <>
                  <video
                    ref={qrVideoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-8 border-2 border-[#7CE3D8] rounded-2xl pointer-events-none shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/65 text-white text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap">
                    모임장의 QR 코드를 사각형 안에 비춰주세요
                  </span>
                </>
              ) : (
                <div className="p-6 text-center space-y-2 text-white/80">
                  <div className="text-3xl">📷</div>
                  <p className="text-xs font-semibold leading-relaxed">
                    {qrCameraStatus === 'unsupported'
                      ? '이 브라우저는 카메라 QR 스캔을 지원하지 않아요.'
                      : '카메라 권한이 없거나 미리보기 환경에서는 카메라를 열 수 없어요.'}
                  </p>
                  <p className="text-[11px] text-white/60">
                    아래에 공유받은 링크나 초대코드를 붙여넣어 바로 입장할 수 있어요!
                  </p>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleParseAndJoinGuest(qrScanInput);
              }}
              className="space-y-2"
            >
              <label className="block text-[11px] font-bold text-slate-500">
                QR 링크 또는 초대코드 직접 입력
              </label>
              <div className="flex items-center gap-1.5 w-full">
                <input
                  type="text"
                  value={qrScanInput}
                  onChange={(e) => setQrScanInput(e.target.value)}
                  placeholder={`예: ${getMonthPrefixYYMM()}003 또는 공유 링크`}
                  className="flex-1 min-w-0 w-full bg-[#FFFDF9] border border-[#EDE3D8] rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#4ECDC4]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0c645d] text-white text-xs font-bold shrink-0 whitespace-nowrap transition"
                >
                  입장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
         MODAL 5: WEB APP (PWA) INSTALL GUIDE MODAL
      ==================================================================== */}
      {showInstallGuideModal && (
        <div
          onClick={() => setShowInstallGuideModal(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#2D3142] inline-flex items-center gap-1.5">
                <span>📱</span>
                모여라 웹앱 홈 화면에 추가하기
              </h3>
              <button
                type="button"
                onClick={() => setShowInstallGuideModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              앱스토어에서 따로 설치하지 않아도, 스마트폰 홈 화면에 아이콘을 추가해 일반 앱처럼 전체 화면으로 빠르게 열 수 있어요!
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl p-3 space-y-1">
                <div className="font-bold text-[#2D3142]">🍎 아이폰 (Safari)</div>
                <p className="text-slate-500 leading-relaxed">
                  하단 <strong>공유 버튼(⬆️)</strong> 누르기 ➔ <strong>「홈 화면에 추가」</strong> 선택 ➔ 우측 상단 <strong>추가</strong>
                </p>
              </div>
              <div className="bg-[#FFFDF9] border border-[#EDE3D8] rounded-2xl p-3 space-y-1">
                <div className="font-bold text-[#2D3142]">🤖 안드로이드 (Chrome · 삼성 인터넷)</div>
                <p className="text-slate-500 leading-relaxed">
                  우측 상단 <strong>메뉴(⋮)</strong> 누르기 ➔ <strong>「홈 화면에 추가」</strong> 또는 <strong>「앱 설치」</strong> 선택
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstallGuideModal(false)}
              className="w-full py-2.5 rounded-2xl bg-[#2D3142] hover:bg-[#1f2230] text-white text-xs font-bold transition"
            >
              확인했어요
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
         MODAL 6: DELETE SAVED ROOM CONFIRMATION MODAL
      ==================================================================== */}
      {deleteTargetRoom && (
        <div
          onClick={() => !isDeletingRoom && setDeleteTargetRoom(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <h3 className="font-bold text-base text-[#2D3142]">
                  {deleteTargetRoom.isHost ? '🗑️ 모임을 완전히 삭제할까요?' : '🧹 내 목록에서 지울까요?'}
                </h3>
                <p className="text-xs font-bold text-[#FF7E6B]">
                  {deleteTargetRoom.title} ({deleteTargetRoom.code})
                </p>
              </div>
              <button
                type="button"
                disabled={isDeletingRoom}
                onClick={() => setDeleteTargetRoom(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed bg-[#FFFDF9] border border-[#F3EAE0] rounded-2xl p-3">
              {deleteTargetRoom.isHost
                ? '모임장이 모임을 삭제하면 서버의 일정 투표, 장소 투표, 더치페이 정산 내역이 모두 영구 삭제되며 다른 참여자도 더 이상 접속할 수 없어요.'
                : '내 기기의 기존 모임 목록에서만 사라지며, 모임 데이터 자체는 삭제되지 않아요. 초대링크나 코드로 언제든 다시 들어올 수 있어요.'}
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isDeletingRoom}
                onClick={() => setDeleteTargetRoom(null)}
                className="py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                disabled={isDeletingRoom}
                onClick={handleConfirmDeleteSavedRoom}
                className={`py-2.5 rounded-2xl text-white text-xs font-bold transition disabled:opacity-50 ${
                  deleteTargetRoom.isHost
                    ? 'bg-rose-500 hover:bg-rose-600'
                    : 'bg-[#2D3142] hover:bg-[#1f2230]'
                }`}
              >
                {isDeletingRoom
                  ? '처리 중...'
                  : deleteTargetRoom.isHost
                  ? '모임 영구 삭제'
                  : '목록에서 지우기'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}