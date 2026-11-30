import { useState, useEffect, useMemo } from 'react';
import { debts } from './data/debts';
import { getStatus, calculateFine, parseDateStr } from './utils/debtUtils';
import DebtCard from './components/DebtCard';
import Summary from './components/Summary';
import Ticker from './components/Ticker';
import './App.css';

function App() {
  const [search, setSearch] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('q') || '';
    }
    return '';
  });

  const [filter, setFilter] = useState('aktif');

  // Sync search with URL query for easy link sharing
  useEffect(() => {
    if (typeof window !== 'undefined' && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (search.trim()) {
        url.searchParams.set('q', search.trim());
      } else {
        url.searchParams.delete('q');
      }
      window.history.replaceState({}, '', url.toString());
    }
  }, [search]);

  const normalise = str => (str ? str.toLowerCase().replace(/\s+/g, '') : '');

  const activeDebts = useMemo(() => debts.filter(d => !d.lunas), []);
  const overdueCount = useMemo(
    () => activeDebts.filter(d => getStatus(d) === 'terlambat').length,
    [activeDebts]
  );
  const lunasCount = useMemo(() => debts.filter(d => d.lunas).length, []);

  const searchedDebts = useMemo(() => {
    if (!search.trim()) return debts;
    const q = normalise(search);
    return debts.filter(d => normalise(d.nama).includes(q) || d.id === q);
  }, [search]);

  const displayedDebts = useMemo(() => {
    let list = [...searchedDebts];

    if (filter === 'aktif') {
      list = list.filter(d => !d.lunas);
    } else if (filter === 'terlambat') {
      list = list.filter(d => !d.lunas && getStatus(d) === 'terlambat');
    } else if (filter === 'terdekat') {
      list = list.filter(d => !d.lunas && getStatus(d) === 'belum');
      list.sort((a, b) => {
        const da = parseDateStr(a.tempo)?.getTime() ?? Infinity;
        const db = parseDateStr(b.tempo)?.getTime() ?? Infinity;
        return da - db;
      });
    } else if (filter === 'lunas') {
      list = list.filter(d => d.lunas);
    } else if (filter === 'terbesar') {
      list.sort((a, b) => {
        const ta = a.jumlah + calculateFine(a.jumlah, a.denda, a.tempo);
        const tb = b.jumlah + calculateFine(b.jumlah, b.denda, b.tempo);
        return tb - ta;
      });
    }

    return list;
  }, [searchedDebts, filter]);

  return (
    <div className="appContainer">
      {/* Header Utama */}
      <header className="mainHeader">
        <div className="headerInner">
          <div className="brandArea">
            <div className="brandIcon" aria-hidden="true">U</div>
            <div>
              <h1 className="brandHeading">Catatan Utang</h1>
              <p className="brandDesc">Rincian Transparansi Pinjaman</p>
            </div>
          </div>
          <span className="activeTag">{activeDebts.length} Tagihan Aktif</span>
        </div>
        <Ticker debts={activeDebts} />
      </header>

      {/* Konten Halaman */}
      <main className="mainContent">
        {/* Banner Penjelasan Sederhana untuk Pengutang / Orang Awam */}
        <div className="helperBanner">
          <p className="helperText">
            Halaman ini memudahkan peminjam melihat rincian pokok, jatuh tempo, denda keterlambatan (jika ada), serta total yang harus dibayar secara transparan.
          </p>
        </div>

        {/* Ringkasan Finansial */}
        <Summary debts={activeDebts} />

        {/* Alat Pencarian & Filter Status */}
        <div className="searchFilterSection">
          <div className="searchBar">
            <span className="searchPrefix" aria-hidden="true">CARI:</span>
            <input
              className="searchInputField"
              type="search"
              placeholder="Ketik nama Anda untuk mencari tagihan…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Cari nama peminjam"
            />
            {search && (
              <button
                type="button"
                className="clearSearchBtn"
                onClick={() => setSearch('')}
                aria-label="Hapus kata kunci pencarian"
              >
                ✕
              </button>
            )}
          </div>

          <div className="filterTabs" role="tablist">
            {[
              { key: 'aktif', label: `Belum Lunas (${activeDebts.length})` },
              { key: 'terlambat', label: `Lewat Tempo${overdueCount > 0 ? ` (${overdueCount})` : ''}`, alert: overdueCount > 0 },
              { key: 'terdekat', label: 'Jatuh Tempo Dekat' },
              { key: 'lunas', label: `Riwayat Lunas (${lunasCount})` },
              { key: 'semua', label: 'Semua Data' },
            ].map(({ key, label, alert }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`tabBtn ${filter === key ? 'tabActive' : ''} ${
                  alert && filter !== key ? 'tabAlert' : ''
                }`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Daftar Kartu Tagihan */}
        {displayedDebts.length === 0 ? (
          <div className="emptyStateBox">
            <p className="emptyTitle">Catatan Tidak Ditemukan</p>
            <p className="emptySubtitle">
              {search
                ? `Tidak ada data tagihan atas nama "${search}". Pastikan ejaan nama sudah benar.`
                : 'Tidak ada data pada kategori filter ini.'}
            </p>
            {(search || filter !== 'aktif') && (
              <button
                type="button"
                className="resetFilterBtn"
                onClick={() => {
                  setSearch('');
                  setFilter('aktif');
                }}
              >
                Tampilkan Semua Tagihan Aktif
              </button>
            )}
          </div>
        ) : (
          <div className="cardDeck">
            {displayedDebts.map(debt => (
              <DebtCard key={debt.id} debt={debt} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mainFooter">
        <p className="footerNotice">
          Data tagihan tercatat resmi. Untuk konfirmasi pembayaran, silakan hubungi via WhatsApp.
        </p>
      </footer>
    </div>
  );
}

export default App;
