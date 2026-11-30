import { formatRupiah, calculateFine, getStatus } from '../utils/debtUtils';
import styles from './Summary.module.css';

export default function Summary({ debts }) {
  const totalPokok = debts.reduce((sum, d) => sum + d.jumlah, 0);
  const totalDenda = debts.reduce((sum, d) => sum + calculateFine(d.jumlah, d.denda, d.tempo), 0);
  const totalAll = totalPokok + totalDenda;
  const overdueCount = debts.filter(d => getStatus(d) === 'terlambat').length;

  return (
    <div className={styles.summaryBox}>
      <div className={styles.headerRow}>
        <div>
          <span className={styles.summaryLabel}>Total Tagihan Belum Lunas</span>
          <div className={styles.amountDisplay}>
            <span className={styles.currency}>Rp</span>
            <span className={styles.amount}>{formatRupiah(totalAll)}</span>
          </div>
        </div>
        {overdueCount > 0 && (
          <span className={styles.overdueAlertBadge}>
            {overdueCount} Lewat Tempo
          </span>
        )}
      </div>

      <div className={styles.detailsRow}>
        <div className={styles.detailCol}>
          <span className={styles.colLabel}>Pokok Utang</span>
          <span className={styles.colValue}>Rp {formatRupiah(totalPokok)}</span>
        </div>
        <div className={styles.divider} />
        <div className={styles.detailCol}>
          <span className={styles.colLabel}>Akumulasi Denda</span>
          <span className={`${styles.colValue} ${totalDenda > 0 ? styles.dendaHighlight : ''}`}>
            Rp {formatRupiah(totalDenda)}
          </span>
        </div>
        <div className={styles.divider} />
        <div className={styles.detailCol}>
          <span className={styles.colLabel}>Status Tagihan</span>
          <span className={styles.colValue}>
            {overdueCount > 0 ? `${overdueCount} perlu bayar` : 'Aman terkendali'}
          </span>
        </div>
      </div>
    </div>
  );
}
