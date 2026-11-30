/**
 * Format number to Indonesian Rupiah string (no symbol, just formatted number)
 * e.g. 1000000 -> "1.000.000"
 */
export function formatRupiah(amount) {
  if (amount == null || isNaN(amount)) return '0';
  return Math.round(amount).toLocaleString('id-ID');
}

/**
 * Parse rupiah string back to number
 * e.g. "1.000.000" -> 1000000
 */
export function parseRupiah(str) {
  if (!str) return 0;
  return parseFloat(String(str).replace(/\./g, '').replace(',', '.')) || 0;
}

/**
 * Parse DD/MM/YYYY date string to Date object (local midnight)
 */
export function parseDateStr(dateStr) {
  if (!dateStr) return null;
  const [d, m, y] = dateStr.split('/');
  if (!d || !m || !y) return null;
  return new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
}

/**
 * Format Date object to DD/MM/YYYY string
 */
export function formatDateStr(date) {
  if (!date) return '';
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

/**
 * Calculate overdue periods since dueDate.
 * Denda starts on the day AFTER the due date (H+1) and increments every month.
 * e.g. due 17 Apr → 18 Apr = 1, 18 May = 2, 18 Jun = 3, …
 * Returns 0 if not overdue.
 */
export function monthsOverdue(dueDateStr, today = new Date()) {
  const due = parseDateStr(dueDateStr);
  if (!due) return 0;
  // Normalize today to midnight
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (now <= due) return 0;
  // First overdue date is due + 1 day; count full months from there and add 1
  const firstOverdue = new Date(due.getFullYear(), due.getMonth(), due.getDate() + 1);
  let months = (now.getFullYear() - firstOverdue.getFullYear()) * 12 + (now.getMonth() - firstOverdue.getMonth());
  if (now.getDate() < firstOverdue.getDate()) months -= 1;
  return Math.max(1, months + 1);
}

/**
 * Calculate days difference between today and due date
 * Positive = overdue days
 * Negative = days remaining until due
 */
export function getDaysDiff(dueDateStr, today = new Date()) {
  const due = parseDateStr(dueDateStr);
  if (!due) return 0;
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffTime = now.getTime() - due.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Calculate total fine amount.
 * Fine = principal * (finePercent/100) * monthsOverdue
 */
export function calculateFine(principal, finePercent, dueDateStr, today = new Date()) {
  const months = monthsOverdue(dueDateStr, today);
  if (months <= 0) return 0;
  return principal * (finePercent / 100) * months;
}

/**
 * Get debt status: 'lunas' | 'belum' | 'terlambat'
 */
export function getStatus(debt, today = new Date()) {
  if (debt.lunas) return 'lunas';
  const due = parseDateStr(debt.tempo);
  if (!due) return 'belum';
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (now > due) return 'terlambat';
  return 'belum';
}

/**
 * Generate transparent reminder text for WhatsApp / Clipboard
 */
export function generateShareText(debt) {
  const fine = calculateFine(debt.jumlah, debt.denda, debt.tempo);
  const total = debt.jumlah + fine;
  const overdueM = monthsOverdue(debt.tempo);
  const status = getStatus(debt);

  const lines = [
    `*CATATAN TAGIHAN & UTANG*`,
    `Nama: ${debt.nama}`,
    `Status: ${status === 'lunas' ? 'LUNAS' : status === 'terlambat' ? `TERLAMBAT (${overdueM} Bulan)` : 'BELUM JATUH TEMPO'}`,
    `-------------------------`,
    `• Pokok Utang: Rp ${formatRupiah(debt.jumlah)}`,
    `• Tanggal Jatuh Tempo: ${debt.tempo}`,
  ];

  if (fine > 0) {
    lines.push(`• Denda (${debt.denda}%/bln × ${overdueM} bln): Rp ${formatRupiah(fine)}`);
  }

  lines.push(`• Total Tagihan: Rp ${formatRupiah(total)}`);
  lines.push(`-------------------------`);
  lines.push(`Rincian transparan dapat dicek langsung di tautan:`);
  
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    url.searchParams.set('q', debt.nama);
    lines.push(url.toString());
  }

  return lines.join('\n');
}
