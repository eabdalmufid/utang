import { useState } from 'react';
import {
  formatRupiah,
  calculateFine,
  getStatus,
  monthsOverdue,
  getDaysDiff,
  generateShareText,
} from '../utils/debtUtils';
import styles from './DebtCard.module.css';

export default function DebtCard({ debt }) {
  const [copied, setCopied] = useState(false);
  const [showHowToPay, setShowHowToPay] = useState(false);

  const status = getStatus(debt);
  const fine = calculateFine(debt.jumlah, debt.denda, debt.tempo);
  const total = debt.jumlah + fine;
  const overdueMonths = monthsOverdue(debt.tempo);
  const daysDiff = getDaysDiff(debt.tempo);

  const handleCopy = async () => {
    try {
      const text = generateShareText(debt);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleShareWhatsApp = () => {
    const text = generateShareText(debt);
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <article
      className={`${styles.card} ${
        status === 'terlambat' ? styles.cardOverdue : status === 'lunas' ? styles.cardLunas : ''
      }`}
    >
      {/* Header Info */}
      <div className={styles.header}>
        <div>
          <span className={styles.idBadge}>Nomor Tagihan #{debt.id}</span>
          <h3 className={styles.borrowerName}>{debt.nama}</h3>
        </div>

        <div className={styles.stampArea}>
          {status === 'terlambat' && (
            <span className={styles.stampOverdue}>
              Lewat {overdueMonths} Bulan
            </span>
          )}
          {status === 'belum' && (
            <span className={styles.stampBelum}>
              Belum Jatuh Tempo
            </span>
          )}
          {status === 'lunas' && (
            <span className={styles.stampLunas}>
              Sudah Lunas
            </span>
          )}
        </div>
      </div>

      {/* Rincian Tagihan yang Jelas untuk Orang Awam */}
      <div className={styles.bodyList}>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Pokok Utang</span>
          <span className={styles.rowValue}>Rp {formatRupiah(debt.jumlah)}</span>
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>Batas Jatuh Tempo</span>
          <div className={styles.dateInfo}>
            <span className={styles.rowValue}>{debt.tempo}</span>
            {status === 'terlambat' && (
              <span className={styles.badgeLate}>+{daysDiff} hari lewat</span>
            )}
            {status === 'belum' && daysDiff < 0 && (
              <span className={styles.badgeRemain}>Tersisa {Math.abs(daysDiff)} hari</span>
            )}
          </div>
        </div>

        <div className={styles.row}>
          <span className={styles.rowLabel}>Aturan Denda</span>
          <span className={styles.rowValueMuted}>
            {debt.denda > 0 ? `${debt.denda}% per bulan` : 'Tidak ada denda'}
          </span>
        </div>

        {fine > 0 && (
          <div className={`${styles.row} ${styles.rowDenda}`}>
            <div>
              <span className={styles.dendaTitle}>Denda Keterlambatan</span>
              <span className={styles.dendaFormula}>
                ({debt.denda}% × {overdueMonths} bulan)
              </span>
            </div>
            <span className={styles.dendaAmount}>+ Rp {formatRupiah(fine)}</span>
          </div>
        )}

        {/* Box Total Utama */}
        <div className={styles.totalBox}>
          <div>
            <span className={styles.totalLabel}>
              {status === 'lunas' ? 'Total yang Telah Dibayar' : 'Total yang Harus Dibayar'}
            </span>
            <div className={styles.totalAmount}>Rp {formatRupiah(total)}</div>
          </div>
        </div>
      </div>

      {/* Petunjuk Cara Bayar jika dibuka */}
      {showHowToPay && (
        <div className={styles.howToPayBox}>
          <p className={styles.howToPayTitle}>Petunjuk Pembayaran & Konfirmasi:</p>
          <ol className={styles.howToPayList}>
            <li>Lakukan transfer sesuai total tagihan di atas ke rekening yang telah disepakati.</li>
            <li>Setelah transfer berhasil, klik tombol <strong>"Kirim ke WhatsApp"</strong> di bawah untuk mengirim konfirmasi dan bukti transfer.</li>
            <li>Status catatan ini akan langsung diperbarui menjadi <strong>Sudah Lunas</strong> setelah diverifikasi.</li>
          </ol>
        </div>
      )}

      {/* Tombol Aksi Ramah Jempol */}
      <div className={styles.actionRow}>
        <button
          type="button"
          onClick={handleShareWhatsApp}
          className={styles.waBtn}
          aria-label={`Kirim tagihan ${debt.nama} ke WhatsApp`}
        >
          Kirim ke WhatsApp
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className={`${styles.copyBtn} ${copied ? styles.copySuccess : ''}`}
          aria-label="Salin rincian tagihan"
        >
          {copied ? 'Tersalin' : 'Salin Rincian'}
        </button>

        <button
          type="button"
          onClick={() => setShowHowToPay(!showHowToPay)}
          className={styles.helpBtn}
          aria-expanded={showHowToPay}
          aria-label="Tampilkan cara pembayaran"
        >
          {showHowToPay ? 'Tutup' : 'Cara Bayar'}
        </button>
      </div>
    </article>
  );
}
