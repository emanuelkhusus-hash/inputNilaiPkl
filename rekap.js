(function () {
  'use strict';

  const cfg = window.PKL_CONFIG || {};
  const APPS_SCRIPT_URL = (cfg.APPS_SCRIPT_URL || '').trim();
  const IS_DEMO = !APPS_SCRIPT_URL;

  const DEMO_RECORDS = [
    {
      rowIndex: 2,
      nama: 'ABDILLAH GALIH PANJI UTOMO',
      kelas: 'XII TEI',
      namaDudi: 'PT. WMU (WIDODO MAKMUR UNGGAS)_2',
      alamatDudi: 'GIRIBELAH JL. RAYA KIDUL NO.KM 1.5, GIRITONTRO',
      pembimbingDudi: '-',
      pembimbingSekolah: 'AGUNG BUDIONO, S. PD.',
      nilai1: 88,
      nilai2: 90,
      nilai3: 86,
      nilai4: 88,
      rerata: 88,
      buktiLink: '',
      waktuInput: '15/12/2026 09:45:00',
      status: 'Sudah Input',
      sudahInput: true
    },
    {
      rowIndex: 3,
      nama: 'ABHISTA PUTRA PRATAMA',
      kelas: 'XII TAV',
      namaDudi: 'SHARP SERVICE CENTER',
      alamatDudi: 'JL. BHAYANGKARA NO.44 PANULARAN, LAWEYAN, SURAKARTA',
      pembimbingDudi: 'YUONO ADI',
      pembimbingSekolah: 'LASTRI SULISTYO RINI, S. T.',
      nilai1: null,
      nilai2: null,
      nilai3: null,
      nilai4: null,
      rerata: null,
      buktiLink: '',
      waktuInput: '',
      status: 'Belum Input',
      sudahInput: false
    },
    {
      rowIndex: 4,
      nama: 'ADI KURNIAWAN',
      kelas: 'XII TJKT 4',
      namaDudi: 'MITRA TEKNIK KOMPUTER DAN NETWORKING',
      alamatDudi: 'SUNGGINGAN, LEBAK, PRACIMANTORO, WONOGIRI',
      pembimbingDudi: 'PAK PURWANTO',
      pembimbingSekolah: 'F. MAHARJONO, S. KOM',
      nilai1: 92,
      nilai2: 90,
      nilai3: 94,
      nilai4: 91,
      rerata: 91.75,
      buktiLink: '',
      waktuInput: '15/12/2026 10:05:12',
      status: 'Sudah Input',
      sudahInput: true
    },
    {
      rowIndex: 5,
      nama: 'ADIESTINA SAQIA ZAHRA',
      kelas: 'XII TJKT 3',
      namaDudi: 'DUTA SARANA COMPUTER',
      alamatDudi: 'JL. GOTONG ROYONG NO. 37, SEWU, KEC. JEBRES, KOTA SURAKARTA',
      pembimbingDudi: 'PIPIT SANDRA',
      pembimbingSekolah: 'RUDY DARMAWAN, S. PD.',
      nilai1: 90,
      nilai2: 88,
      nilai3: 92,
      nilai4: 85,
      rerata: 88.75,
      buktiLink: '',
      waktuInput: '15/12/2026 09:30:00',
      status: 'Sudah Input',
      sudahInput: true
    }
  ];

  const state = {
    records: [],
    matches: [],
    highlightIndex: -1
  };

  const el = {
    schoolNameLabel: document.getElementById('schoolNameLabel'),
    academicYearLabel: document.getElementById('academicYearLabel'),
    connectionBadge: document.getElementById('connectionBadge'),
    demoBanner: document.getElementById('demoBanner'),
    rekapError: document.getElementById('rekapError'),
    rekapErrorText: document.getElementById('rekapErrorText'),
    retryBtn: document.getElementById('retryBtn'),
    refreshBtn: document.getElementById('refreshBtn'),

    searchInput: document.getElementById('searchInput'),
    clearRekapSearchBtn: document.getElementById('clearRekapSearchBtn'),
    rekapSearchDropdown: document.getElementById('rekapSearchDropdown'),
    studentCountHint: document.getElementById('studentCountHint'),
    countTotal: document.getElementById('countTotal'),
    countDone: document.getElementById('countDone'),
    countPending: document.getElementById('countPending'),

    resultCard: document.getElementById('resultCard'),
    resNama: document.getElementById('resNama'),
    resStatusSub: document.getElementById('resStatusSub'),
    resStatusChip: document.getElementById('resStatusChip'),
    resRerataHero: document.getElementById('resRerataHero'),
    resRerataBig: document.getElementById('resRerataBig'),
    resRerataSub: document.getElementById('resRerataSub'),
    resKelas: document.getElementById('resKelas'),
    resPembimbingSekolah: document.getElementById('resPembimbingSekolah'),
    resDudi: document.getElementById('resDudi'),
    resAlamat: document.getElementById('resAlamat'),
    resPembimbingDudi: document.getElementById('resPembimbingDudi'),
    resWaktu: document.getElementById('resWaktu'),
    resPendingBox: document.getElementById('resPendingBox'),
    resScoresBox: document.getElementById('resScoresBox'),
    resN1: document.getElementById('resN1'),
    resN2: document.getElementById('resN2'),
    resN3: document.getElementById('resN3'),
    resN4: document.getElementById('resN4'),
    resTotal: document.getElementById('resTotal'),
    resRerata: document.getElementById('resRerata'),
    resBuktiBtn: document.getElementById('resBuktiBtn')
  };

  function normalizeText(val) {
    return String(val || '').replace(/\s+/g, ' ').trim().toUpperCase();
  }

  function formatScore(val) {
    if (val === null || val === undefined || val === '') return '-';
    const num = Number(val);
    return isNaN(num) ? '-' : String(num);
  }

  function formatRerata(rec) {
    if (rec.rerata !== null && rec.rerata !== undefined) {
      return Number(rec.rerata).toFixed(2);
    }
    if (rec.nilai1 !== null && rec.nilai2 !== null && rec.nilai3 !== null && rec.nilai4 !== null) {
      return ((rec.nilai1 + rec.nilai2 + rec.nilai3 + rec.nilai4) / 4).toFixed(2);
    }
    return '-';
  }

  function calcTotal(rec) {
    if (rec.nilai1 !== null && rec.nilai2 !== null && rec.nilai3 !== null && rec.nilai4 !== null) {
      return Math.round((rec.nilai1 + rec.nilai2 + rec.nilai3 + rec.nilai4) * 100) / 100;
    }
    return null;
  }

  function updateCounters() {
    const total = state.records.length;
    const done = state.records.filter(r => r.sudahInput).length;
    const pending = total - done;
    el.countTotal.textContent = String(total);
    el.countDone.textContent = String(done);
    el.countPending.textContent = String(pending);
  }

  async function loadData() {
    if (cfg.SCHOOL_NAME) el.schoolNameLabel.textContent = cfg.SCHOOL_NAME;
    if (cfg.ACADEMIC_YEAR) el.academicYearLabel.textContent = cfg.ACADEMIC_YEAR;

    el.rekapError.classList.add('hidden');
    el.connectionBadge.className = 'status-pill status-loading';
    el.connectionBadge.textContent = 'Memuat data...';
    el.countTotal.textContent = '-';
    el.countDone.textContent = '-';
    el.countPending.textContent = '-';
    el.searchInput.disabled = true;
    el.refreshBtn.disabled = true;

    try {
      if (IS_DEMO) {
        el.demoBanner.classList.remove('hidden');
        el.connectionBadge.className = 'status-pill status-demo';
        el.connectionBadge.textContent = 'Mode Demo';
        state.records = DEMO_RECORDS.map(r => ({ ...r }));
      } else {
        el.demoBanner.classList.add('hidden');
        const res = await fetch(APPS_SCRIPT_URL + '?action=rekap', { method: 'GET' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!data.ok) {
          if (String(data.error || '').includes('tidak dikenal')) {
            throw new Error(
              'Script Apps Script Anda masih versi lama. Salin isi gas/Code.gs terbaru ke Apps Script lalu Deploy -> Manage deployments -> Edit -> New version.'
            );
          }
          throw new Error(data.error || 'Gagal memuat data.');
        }
        state.records = data.records || [];
        el.connectionBadge.className = 'status-pill status-connected';
        el.connectionBadge.textContent = 'Terhubung ke Spreadsheet';
      }

      updateCounters();
      el.searchInput.disabled = false;
      el.studentCountHint.textContent =
        'Tersedia ' + state.records.length + ' peserta PKL. Ketik nama untuk memunculkan daftar.';
    } catch (err) {
      el.connectionBadge.className = 'status-pill status-error';
      el.connectionBadge.textContent = 'Gagal Terhubung';
      el.rekapErrorText.textContent = err.message || 'Gagal memuat data dari Google Spreadsheet.';
      el.rekapError.classList.remove('hidden');
      el.studentCountHint.textContent = 'Gagal memuat daftar peserta PKL.';
    } finally {
      el.refreshBtn.disabled = false;
    }
  }

  function renderDropdown(query) {
    const q = normalizeText(query);
    if (!q) {
      state.matches = state.records.slice(0, 30);
    } else {
      state.matches = state.records
        .filter(rec => normalizeText(rec.nama).includes(q))
        .slice(0, 40);
    }

    el.rekapSearchDropdown.innerHTML = '';
    state.highlightIndex = -1;

    if (state.matches.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'combobox-empty';
      emptyLi.textContent = 'Nama peserta tidak ditemukan.';
      el.rekapSearchDropdown.appendChild(emptyLi);
      el.rekapSearchDropdown.classList.remove('hidden');
      return;
    }

    state.matches.forEach((rec, idx) => {
      const li = document.createElement('li');
      li.className = 'combobox-item';
      li.setAttribute('role', 'option');
      li.dataset.index = String(idx);

      const mainDiv = document.createElement('div');
      mainDiv.className = 'combobox-item-main';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'combobox-item-name';
      nameSpan.textContent = rec.nama;

      const subSpan = document.createElement('span');
      subSpan.className = 'combobox-item-sub';
      subSpan.textContent = (rec.kelas ? rec.kelas + ' \u2022 ' : '') + (rec.namaDudi || '-');

      mainDiv.appendChild(nameSpan);
      mainDiv.appendChild(subSpan);

      const rightBadge = document.createElement('span');
      if (rec.sudahInput) {
        rightBadge.className = 'badge-done';
        rightBadge.textContent = 'Sudah Input';
      } else {
        rightBadge.className = 'badge-kelas';
        rightBadge.textContent = 'Belum Input';
      }

      li.appendChild(mainDiv);
      li.appendChild(rightBadge);
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        showStudentResult(rec);
      });

      el.rekapSearchDropdown.appendChild(li);
    });

    el.rekapSearchDropdown.classList.remove('hidden');
  }

  function updateHighlight() {
    const items = el.rekapSearchDropdown.querySelectorAll('.combobox-item');
    items.forEach((item, idx) => {
      item.classList.toggle('highlighted', idx === state.highlightIndex);
      if (idx === state.highlightIndex) {
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function showStudentResult(rec) {
    el.searchInput.value = rec.nama;
    el.clearRekapSearchBtn.classList.remove('hidden');
    el.rekapSearchDropdown.classList.add('hidden');

    el.resNama.textContent = rec.nama;
    el.resKelas.textContent = rec.kelas || '-';
    el.resPembimbingSekolah.textContent = rec.pembimbingSekolah || '-';
    el.resDudi.textContent = rec.namaDudi || '-';
    el.resAlamat.textContent = rec.alamatDudi || '-';
    el.resPembimbingDudi.textContent = rec.pembimbingDudi || '-';
    el.resWaktu.textContent = rec.waktuInput || '-';

    if (rec.sudahInput) {
      el.resStatusChip.className = 'status-chip status-chip-done';
      el.resStatusChip.textContent = 'Sudah Input';
      el.resStatusSub.textContent = rec.waktuInput
        ? 'Diinput pada ' + rec.waktuInput
        : 'Nilai PKL sudah tercatat';

      el.resN1.textContent = formatScore(rec.nilai1);
      el.resN2.textContent = formatScore(rec.nilai2);
      el.resN3.textContent = formatScore(rec.nilai3);
      el.resN4.textContent = formatScore(rec.nilai4);

      const total = calcTotal(rec);
      const rerataText = formatRerata(rec);
      el.resTotal.textContent = total !== null ? String(total) : '-';
      el.resRerata.textContent = rerataText;

      el.resRerataBig.textContent = rerataText;
      el.resRerataSub.textContent =
        total !== null ? 'Total Skor: ' + total + ' \u00F7 4' : 'Nilai Rerata (Total \u00F7 4)';
      el.resRerataHero.classList.remove('hidden');

      if (rec.buktiLink) {
        el.resBuktiBtn.href = rec.buktiLink;
        el.resBuktiBtn.classList.remove('hidden');
      } else {
        el.resBuktiBtn.removeAttribute('href');
        el.resBuktiBtn.classList.add('hidden');
      }

      el.resPendingBox.classList.add('hidden');
      el.resScoresBox.classList.remove('hidden');
    } else {
      el.resStatusChip.className = 'status-chip status-chip-pending';
      el.resStatusChip.textContent = 'Belum Input';
      el.resStatusSub.textContent = 'Menunggu input nilai dari siswa';

      el.resRerataHero.classList.add('hidden');
      el.resScoresBox.classList.add('hidden');
      el.resPendingBox.classList.remove('hidden');
    }

    el.resultCard.classList.remove('hidden');
  }

  function clearSearch() {
    el.searchInput.value = '';
    el.clearRekapSearchBtn.classList.add('hidden');
    el.rekapSearchDropdown.classList.add('hidden');
    el.resRerataHero.classList.add('hidden');
    el.resPendingBox.classList.add('hidden');
    el.resultCard.classList.add('hidden');
    el.searchInput.focus();
  }

  // Event listeners
  el.searchInput.addEventListener('focus', () => {
    if (!el.searchInput.disabled) {
      renderDropdown(el.searchInput.value);
    }
  });

  el.searchInput.addEventListener('input', () => {
    const val = el.searchInput.value;
    el.clearRekapSearchBtn.classList.toggle('hidden', !val);
    if (!val) {
      el.resRerataHero.classList.add('hidden');
      el.resPendingBox.classList.add('hidden');
      el.resultCard.classList.add('hidden');
    }
    renderDropdown(val);
  });

  el.searchInput.addEventListener('keydown', (e) => {
    if (el.rekapSearchDropdown.classList.contains('hidden')) return;
    const count = state.matches.length;
    if (!count) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.highlightIndex = (state.highlightIndex + 1) % count;
      updateHighlight();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.highlightIndex = (state.highlightIndex - 1 + count) % count;
      updateHighlight();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const targetIdx = state.highlightIndex >= 0 ? state.highlightIndex : 0;
      if (state.matches[targetIdx]) {
        showStudentResult(state.matches[targetIdx]);
      }
    } else if (e.key === 'Escape') {
      el.rekapSearchDropdown.classList.add('hidden');
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#rekapSearchCombobox')) {
      el.rekapSearchDropdown.classList.add('hidden');
    }
  });

  el.clearRekapSearchBtn.addEventListener('click', clearSearch);
  el.refreshBtn.addEventListener('click', () => {
    clearSearch();
    loadData();
  });
  el.retryBtn.addEventListener('click', loadData);

  loadData();
})();
