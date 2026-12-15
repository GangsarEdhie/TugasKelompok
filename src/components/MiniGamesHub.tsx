import React, { useEffect, useState } from 'react';
import { soundFx } from '../utils/soundFx';
import { RoleIllustration } from './RoleIllustration';

interface MiniGamesHubProps {
  idleCash: number;
  idleLevel: number;
  idleAutoRate: number;
  endlessBest: number;
  onAddIdleCash: (amount: number) => void;
  onUpgradeIdle: (cost: number, rateBoost: number) => void;
  onUpdateEndlessBest: (score: number) => void;
}

const CONVEYOR_ITEMS = [
  { id: 'c1', name: 'Kopi Arabika 250g', code: '899101', isBulk: false, price: 48000 },
  { id: 'c2', name: 'Apel Fuji (Timbang PLU 4012)', code: 'PLU-4012', isBulk: true, price: 24000 },
  { id: 'c3', name: 'Minyak Zaitun 500ml', code: '899204', isBulk: false, price: 79000 },
  { id: 'c4', name: 'Beras Organik (Timbang PLU 4012)', code: 'PLU-4012', isBulk: true, price: 36000 },
];

const THREE_D_GAMES = [
  {
    id: '3d-cashier',
    roleArtId: 'cashier-retail',
    title: '3D cashier simulator',
    venue: 'Clementine Checkout',
    desc: 'Putar produk untuk memindai barcode, masukkan kode timbang, kemas tas, dan hitung kembalian.',
    tasks: ['Pindai barcode item', 'Cek kode timbang PLU', 'Kemas kantong belanja'],
  },
  {
    id: '3d-coffee',
    roleArtId: 'barista-cafe',
    title: '3D coffee shop game',
    venue: 'Finch & Foam',
    desc: 'Atur gilingan kopi, dengarkan catatan pesanan tamu, dan racik beberapa pesanan minuman sekaligus.',
    tasks: ['Atur gilingan espresso', 'Cek catatan susu/suhu', 'Siapkan gelas pickup'],
  },
  {
    id: '3d-cooking',
    roleArtId: 'line-cook',
    title: '3D cooking game',
    venue: 'Copper Finch',
    desc: 'Kelola panggangan, perhatikan suhu & tingkat kematangan, lalu kirimkan satu meja bersama.',
    tasks: ['Cek suhu panggangan', 'Pisahkan talenan mentah/matang', 'Kirim tiket meja serentak'],
  },
  {
    id: '3d-mechanic',
    roleArtId: 'qc-inspector',
    title: '3D mechanic game',
    venue: 'Bay 03',
    desc: 'Wawancarai pengemudi, periksa sumber gangguan kendaraan, dan selesaikan perbaikan sesuai urutan.',
    tasks: ['Catat keluhan pengemudi', 'Periksa sistem kelistrikan/rem', 'Uji coba keselamatan'],
  },
  {
    id: '3d-truck',
    roleArtId: 'dispatcher-911',
    title: '3D truck game',
    venue: 'Harbor Shift',
    desc: 'Periksa armada dan arahkan posisi truk/trailer ke area bongkar muat pelabuhan yang padat.',
    tasks: ['Cek rem & spion armada', 'Arahkan trailer ke dock', 'Konfirmasi keamanan area'],
  },
  {
    id: '3d-construction',
    roleArtId: 'crane-rigger',
    title: '3D construction game',
    venue: 'Pier 07',
    desc: 'Pilih perlengkapan angkat, beri aba-aba derek, dan tempatkan muatan di area kerja dengan aman.',
    tasks: ['Inspeksi sling & kapasitas', 'Beri aba-aba angkat aman', 'Turunkan muatan tepat titik'],
  },
];

export const MiniGamesHub: React.FC<MiniGamesHubProps> = ({
  idleCash,
  idleLevel,
  idleAutoRate,
  endlessBest,
  onAddIdleCash,
  onUpgradeIdle,
  onUpdateEndlessBest,
}) => {
  const [scannedIds, setScannedIds] = useState<string[]>([]);
  const [pluInput, setPluInput] = useState('');
  const [cashierLog, setCashierLog] = useState('Pindai item di konveyor dan masukkan kode timbang PLU 4012 untuk item curah.');
  const [tiltX, setTiltX] = useState(14);
  const [tiltY, setTiltY] = useState(-12);

  const [selected3dGame, setSelected3dGame] = useState(THREE_D_GAMES[0]);
  const [completedTaskIdx, setCompletedTaskIdx] = useState<number[]>([]);
  const [miniStepScore, setMiniStepScore] = useState(0);

  const [rushScore, setRushScore] = useState(0);
  const [rushLives, setRushLives] = useState(3);
  const [rushCaseIndex, setRushCaseIndex] = useState(0);

  useEffect(() => {
    if (idleAutoRate <= 0) return;
    const interval = window.setInterval(() => {
      onAddIdleCash(idleAutoRate);
    }, 2000);
    return () => window.clearInterval(interval);
  }, [idleAutoRate, onAddIdleCash]);

  const handleScanItem = (item: (typeof CONVEYOR_ITEMS)[number]) => {
    if (item.isBulk && pluInput.trim() !== '4012') {
      soundFx.playError();
      setCashierLog(`Item "${item.name}" butuh kode timbang 4012 di kolom PLU sebelum dipindai.`);
      return;
    }
    if (scannedIds.includes(item.id)) {
      soundFx.playClick();
      setCashierLog(`"${item.name}" sudah masuk ke keranjang kasir.`);
      return;
    }
    soundFx.playSuccess();
    const next = [...scannedIds, item.id];
    setScannedIds(next);
    setPluInput('');
    setCashierLog(`Terpindai: ${item.name} (Rp${item.price.toLocaleString('id-ID')}) · Total ${next.length}/4 item.`);
  };

  const totalCheckout = CONVEYOR_ITEMS.filter((i) => scannedIds.includes(i.id)).reduce(
    (sum, item) => sum + item.price,
    0
  );

  const rushPrompts = [
    {
      q: 'Pesanan masuk: 2x paket harian @ Rp25.000 + ongkos kirim Rp10.000. Total tagihan?',
      good: 'Rp60.000',
      bad: 'Rp35.000',
    },
    {
      q: 'Stok batch menunjukkan tanggal kedaluwarsa sudah lewat 3 hari. Tindakan tepat?',
      good: 'Pisahkan & jangan layani',
      bad: 'Tetap kirim agar cepat',
    },
    {
      q: 'Permintaan data sensitif tanpa verifikasi identitas. Sikap tepat?',
      good: 'Tolak & minta verifikasi',
      bad: 'Berikan langsung',
    },
  ];

  const activeRush = rushPrompts[rushCaseIndex % rushPrompts.length];

  const answerRush = (isGood: boolean) => {
    if (rushLives <= 0) {
      soundFx.playClick();
      setRushLives(3);
      setRushScore(0);
      setRushCaseIndex(0);
      return;
    }
    if (isGood) {
      soundFx.playSuccess();
      const nextScore = rushScore + 1;
      setRushScore(nextScore);
      setRushCaseIndex((prev) => prev + 1);
      if (nextScore > endlessBest) {
        onUpdateEndlessBest(nextScore);
      }
    } else {
      soundFx.playError();
      setRushLives((prev) => Math.max(0, prev - 1));
      setRushCaseIndex((prev) => prev + 1);
    }
  };

  const upgradeCost = idleLevel * 50000;

  return (
    <div className="space-y-8">
      {/* 3D Games Directory */}
      <section className="ptj-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#E6CCB5] pb-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830]">
              Koleksi Simulasi Visual 3D
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2B1910]">3D games</h2>
            <p className="text-xs sm:text-sm text-[#593624] mt-1">
              Jalankan shift di meja kasir, kedai kopi, dapur, bengkel, pelabuhan, atau area konstruksi.
            </p>
          </div>
          <span className="font-mono text-xs font-extrabold px-3 py-1.5 rounded-xl bg-[#3F2518] text-[#FBF7F2]">
            Aksi 3D Selesai: {miniStepScore}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {THREE_D_GAMES.map((g) => {
            const active = selected3dGame.id === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setSelected3dGame(g);
                  setCompletedTaskIdx([]);
                }}
                className={`p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-3 transition ${
                  active
                    ? 'bg-[#3F2518] text-white border-[#2B1910] shadow-md'
                    : 'bg-white text-[#2B1910] border-[#3F2518] hover:bg-[#FBF7F2]'
                }`}
              >
                <RoleIllustration roleId={g.roleArtId} compact />
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold">{g.title}</span>
                    <span className="text-xs font-extrabold">›</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${active ? 'text-[#E6CCB5]' : 'text-[#593624]'}`}>
                    {g.desc}
                  </p>
                </div>
                <span className={`text-[11px] font-bold ${active ? 'text-[#EAB308]' : 'text-[#754830]'}`}>
                  {g.venue}
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive 3D Station Checklist */}
        <div className="bg-[#FBF7F2] border-2 border-[#3F2518] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#754830]">
                Meja Kerja Aktif · {selected3dGame.venue}
              </span>
              <h3 className="text-base font-extrabold text-[#2B1910]">{selected3dGame.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFx.playSuccess();
                setMiniStepScore((prev) => prev + 1);
                setCompletedTaskIdx([]);
                onAddIdleCash(15000);
              }}
              className="px-4 py-2 rounded-xl bg-[#3F2518] hover:bg-[#2B1910] text-white text-xs font-extrabold transition"
            >
              Selesaikan Siklus Shift (+Rp15.000)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {selected3dGame.tasks.map((task, idx) => {
              const done = completedTaskIdx.includes(idx);
              return (
                <button
                  key={task}
                  type="button"
                  onClick={() => {
                    soundFx.playSuccess();
                    if (!done) {
                      setCompletedTaskIdx((prev) => [...prev, idx]);
                      setMiniStepScore((prev) => prev + 1);
                    }
                  }}
                  className={`p-3 rounded-xl border-2 text-left text-xs font-bold transition ${
                    done
                      ? 'bg-emerald-50 border-[#2E6F40] text-[#2E6F40]'
                      : 'bg-white border-[#3F2518] text-[#2B1910] hover:bg-[#F5ECE2]'
                  }`}
                >
                  {done ? '✓ ' : '○ '}
                  {task}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 3D-Perspective Checkout Counter */}
      <section className="ptj-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830]">
              Simulasi Meja Kasir &amp; Timbangan
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#2B1910]">
              Checkout Counter 3D — Pindai &amp; Kode PLU
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setTiltX(14);
                setTiltY(-12);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#F5ECE2] border-2 border-[#3F2518] text-[#2B1910]"
            >
              Sudut Isometrik
            </button>
            <button
              type="button"
              onClick={() => {
                setTiltX(24);
                setTiltY(0);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#F5ECE2] border-2 border-[#3F2518] text-[#2B1910]"
            >
              Sudut Kasir
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div
            className="lg:col-span-6 bg-[#2B1910] rounded-2xl border-2 border-[#3F2518] p-6 min-h-[240px] flex flex-col justify-between text-white relative overflow-hidden"
            style={{ perspective: '900px' }}
          >
            <div
              className="w-full h-36 rounded-2xl bg-gradient-to-br from-[#593624] to-[#8F5B3E] border border-[#E6CCB5]/40 p-4 flex flex-col justify-between shadow-2xl transition-transform duration-300"
              style={{
                transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
              }}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-[#EAB308]">
                <span>POS TERMINAL #01</span>
                <span>{scannedIds.length}/4 ITEM</span>
              </div>
              <div>
                <p className="text-xs text-[#F5ECE2]">Total Transaksi Saat Ini</p>
                <p className="font-mono text-2xl font-extrabold text-white">
                  Rp{totalCheckout.toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#F5ECE2] mt-3 leading-relaxed">{cashierLog}</p>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="bg-[#FBF7F2] border-2 border-[#3F2518] rounded-2xl p-4 space-y-2.5">
              <label htmlFor="plu-code-input" className="block text-xs font-extrabold text-[#2B1910]">
                Kode Timbangan PLU (ketik <code className="text-[#2E6F40]">4012</code> untuk item curah)
              </label>
              <div className="flex gap-2">
                <input
                  id="plu-code-input"
                  type="text"
                  value={pluInput}
                  onChange={(e) => setPluInput(e.target.value)}
                  placeholder="Masukkan 4012..."
                  className="flex-1 px-3.5 py-2 rounded-xl border-2 border-[#3F2518] bg-white font-mono text-sm"
                />
                {scannedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setScannedIds([]);
                      setCashierLog('Transaksi direset. Siap melayani pelanggan berikutnya.');
                    }}
                    className="px-3.5 py-2 rounded-xl border-2 border-[#3F2518] bg-white text-xs font-bold"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CONVEYOR_ITEMS.map((item) => {
                const done = scannedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleScanItem(item)}
                    className={`p-3 rounded-2xl border-2 text-left transition ${
                      done
                        ? 'bg-emerald-50 border-[#2E6F40]'
                        : 'bg-white border-[#3F2518] hover:bg-[#FBF7F2]'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#2B1910]">{item.name}</p>
                    <p className="font-mono text-[11px] text-[#593624] mt-0.5">
                      {item.code} · Rp{item.price.toLocaleString('id-ID')} {done ? '✓' : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Idle Tycoon & Endless Rush */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="ptj-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830]">
                Mode Idle Tycoon
              </span>
              <h3 className="text-lg font-extrabold text-[#2B1910]">
                Kembangkan Unit Operasional (Lv. {idleLevel})
              </h3>
            </div>
            <span className="font-mono text-sm font-extrabold text-[#2E6F40]">
              Rp{idleCash.toLocaleString('id-ID')}
            </span>
          </div>

          <p className="text-xs text-[#593624] leading-relaxed">
            Layani tugas manual atau tingkatkan sistem otomatis agar pendapatan operasional mengalir tiap 2 detik (+Rp{idleAutoRate.toLocaleString('id-ID')}/siklus).
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                onAddIdleCash(15000);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#3F2518] hover:bg-[#2B1910] text-white text-xs font-extrabold transition"
            >
              Proses Pesanan (+Rp15.000)
            </button>
            <button
              type="button"
              disabled={idleCash < upgradeCost}
              onClick={() => {
                soundFx.playSuccess();
                onUpgradeIdle(upgradeCost, 10000);
              }}
              className="px-4 py-2.5 rounded-xl border-2 border-[#3F2518] disabled:opacity-40 text-[#3F2518] font-extrabold text-xs transition"
            >
              Upgrade Otomasi (Rp{upgradeCost.toLocaleString('id-ID')})
            </button>
          </div>
        </section>

        <section className="ptj-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830]">
                Mode Ketahanan
              </span>
              <h3 className="text-lg font-extrabold text-[#2B1910]">Endless Rush (3 Nyawa)</h3>
            </div>
            <div className="text-right font-mono text-xs">
              <span className="font-extrabold text-[#3F2518] block">Skor: {rushScore}</span>
              <span className="text-[#754830]">Rekor: {endlessBest}</span>
            </div>
          </div>

          <p className="text-xs text-[#2B1910] font-semibold bg-[#FBF7F2] border-2 border-[#3F2518] rounded-2xl p-3.5">
            {rushLives > 0
              ? activeRush.q
              : '3 nyawa habis! Tekan tombol di bawah untuk memulai putaran Endless Rush baru.'}
          </p>

          {rushLives > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => answerRush(true)}
                className="p-3 rounded-xl bg-[#FBF7F2] hover:bg-emerald-50 border-2 border-[#3F2518] hover:border-[#2E6F40] text-xs font-bold text-left"
              >
                {activeRush.good}
              </button>
              <button
                type="button"
                onClick={() => answerRush(false)}
                className="p-3 rounded-xl bg-[#FBF7F2] hover:bg-red-50 border-2 border-[#3F2518] hover:border-red-600 text-xs font-bold text-left"
              >
                {activeRush.bad}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => answerRush(true)}
              className="px-4 py-2.5 rounded-xl bg-[#3F2518] text-white text-xs font-extrabold"
            >
              Mulai Ulang Endless Rush
            </button>
          )}
        </section>
      </div>
    </div>
  );
};
