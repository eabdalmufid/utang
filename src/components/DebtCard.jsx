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
  const status = getStatus(debt);
  const fine = calculateFine(debt.jumlah, debt.denda, debt.tempo);
  const total = debt.jumlah + fine;
  const overdueMonths = monthsOverdue(debt.tempo);
  const daysDiff = getDaysDiff(debt.tempo);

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
      </div>
    </article>
  );
}
