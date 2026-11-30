/**
 * Data utang - edit file debts.json di branch `data` untuk mengubah data.
 *
 * Format setiap item di debts.json:
 * {
 *   "id":     string  - unik, bebas diisi (contoh: "1", "a", "xyz")
 *   "nama":   string  - nama peminjam
 *   "jumlah": number  - jumlah pokok utang dalam rupiah (tanpa titik/koma)
 *   "tempo":  string  - tanggal jatuh tempo format DD/MM/YYYY
 *   "denda":  number  - persentase denda per bulan (default 10)
 *   "lunas":  boolean - true jika sudah lunas
 * }
 */
/**
 * Data utang - sumber data utama dibaca dari debts.json.
 * Jika file debts.json kosong (misal saat clone branch main pertama kali),
 * sistem menggunakan data demo ter-masking agar visual aplikasi dapat langsung dipratinjau.
 */
import debtsData from './debts.json';

const fallbackSampleDebts = [
  {
    "id": "1",
    "nama": "F**DA F******TI",
    "jumlah": 5721560,
    "tempo": "30/09/2026",
    "denda": 10,
    "lunas": false
  },
  {
    "id": "2",
    "nama": "F**DA F******TI",
    "jumlah": 903667,
    "tempo": "17/04/2026",
    "denda": 10,
    "lunas": true
  },
  {
    "id": "3",
    "nama": "F**DA F******TI",
    "jumlah": 903667,
    "tempo": "17/05/2026",
    "denda": 10,
    "lunas": true
  },
  {
    "id": "4",
    "nama": "A**F K****UL",
    "jumlah": 150000,
    "tempo": "07/04/2026",
    "denda": 0,
    "lunas": true
  },
  {
    "id": "5",
    "nama": "F**LI F**IH",
    "jumlah": 50000,
    "tempo": "22/03/2026",
    "denda": 0,
    "lunas": true
  }
];

export const debts = Array.isArray(debtsData) && debtsData.length > 0 ? debtsData : fallbackSampleDebts;

