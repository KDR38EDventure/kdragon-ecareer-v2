/**
 * Korean batchim-aware particle helper so generated POV/HMW sentences read naturally.
 */
export function hasBatchim(word) {
  const trimmed = String(word || '').trim();
  if (!trimmed) return false;
  const lastChar = trimmed.replace(/[)\]'".,!?~\s]+$/g, '').slice(-1);
  if (!lastChar) return false;
  const code = lastChar.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 !== 0;
  }
  if (/[013678lmnrLMNR]/.test(lastChar)) return true;
  return false;
}

export function josa(word, pair) {
  const text = String(word || '').trim();
  if (!text) return '';
  const b = hasBatchim(text);
  switch (pair) {
    case '은/는':
      return text + (b ? '은' : '는');
    case '이/가':
      return text + (b ? '이' : '가');
    case '을/를':
      return text + (b ? '을' : '를');
    case '과/와':
      return text + (b ? '과' : '와');
    case '이라는/라는':
      return text + (b ? '이라는' : '라는');
    default:
      return text;
  }
}

/**
 * Parse a 5-digit Korean middle-school student ID (e.g., 20314 -> 2학년 3반 14번).
 */
export function parseStudentId(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 5);
  if (digits.length === 5) {
    return {
      studentId: digits,
      grade: digits[0],
      classNum: String(Number(digits.slice(1, 3))),
      number: String(Number(digits.slice(3, 5)))
    };
  }
  if (digits.length === 4) {
    return {
      studentId: digits,
      grade: digits[0],
      classNum: digits[1],
      number: String(Number(digits.slice(2, 4)))
    };
  }
  return { studentId: digits, grade: '', classNum: '', number: '' };
}

/**
 * Copy text cleanly without leaving page text visibly selected.
 */
export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  } finally {
    const sel = window.getSelection?.();
    if (sel && sel.rangeCount > 0) {
      sel.removeAllRanges();
    }
  }
}

export function formatIsoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatKoreanDate(iso) {
  if (!iso) return '-';
  const parts = String(iso).slice(0, 10).split('-');
  if (parts.length !== 3) return iso;
  return `${parts[0]}년 ${Number(parts[1])}월 ${Number(parts[2])}일`;
}

export function won(num) {
  const n = Number(num) || 0;
  return `${n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString('ko-KR')}원`;
}
