(function () {
  'use strict';

  const cfg = window.PKL_CONFIG || {};
  const APPS_SCRIPT_URL = (cfg.APPS_SCRIPT_URL || '').trim();
  const IS_DEMO = !APPS_SCRIPT_URL;

  // Data contoh untuk Mode Demo (sesuai struktur Spreadsheet "Nilai PKL")
  const DEMO_STUDENTS = [
    {
      rowIndex: 2,
      nama: 'ABDILLAH GALIH PANJI UTOMO',
      kelas: 'XII TEI',
      namaDudi: 'PT. WMU (WIDODO MAKMUR UNGGAS)_2',
      alamatDudi: 'GIRIBELAH JL. RAYA KIDUL NO.KM 1.5, GIRITONTRO, RT.02/RW.01',
      pembimbingDudi: '-',
      pembimbingSekolah: 'AGUNG BUDIONO, S. PD.',
      sudahInput: false,
      waktuInput: ''
    },
    {
      rowIndex: 3,
      nama: 'ABHISTA PUTRA PRATAMA',
      kelas: 'XII TAV',
      namaDudi: 'SHARP SERVICE CENTER',
      alamatDudi: 'JL. BHAYANGKARA NO.44 PANULARAN, LAWEYAN, SURAKARTA',
      pembimbingDudi: 'YUONO ADI',
      pembimbingSekolah: 'LASTRI SULISTYO RINI, S. T.',
      sudahInput: false,
      waktuInput: ''
    },
    {
      rowIndex: 4,
      nama: 'ADI KURNIAWAN',
      kelas: 'XII TJKT 4',
      namaDudi: 'MITRA TEKNIK KOMPUTER DAN NETWORKING',
      alamatDudi: 'SUNGGINGAN, LEBAK, PRACIMANTORO, WONOGIRI',
      pembimbingDudi: 'PAK PURWANTO',
      pembimbingSekolah: 'F. MAHARJONO, S. KOM',
      sudahInput: false,
      waktuInput: ''
    },
    {
      rowIndex: 5,
      nama: 'ADIESTINA SAQIA ZAHRA',
      kelas: 'XII TJKT 3',
      namaDudi: 'DUTA SARANA COMPUTER',
      alamatDudi: 'JL. GOTONG ROYONG NO. 37, SEWU, KEC. JEBRES, KOTA SURAKARTA',
      pembimbingDudi: 'PIPIT SANDRA',
      pembimbingSekolah: 'RUDY DARMAWAN, S. PD.',
      sudahInput: true,
      waktuInput: '15/12/2026 09:30'
    },
    {
      rowIndex: 6,
      nama: 'AFFAN YUDHA FIRLANA',
      kelas: 'XII TJKT 2',
      namaDudi: 'YAMNET BATURETNO',
      alamatDudi: 'BATU TENGAH RT 01/ RW 10, BATURETNO',
      pembimbingDudi: 'HERMAN ROSADI',
      pembimbingSekolah: 'EVI ANDRI K. , S. KOM.',
      sudahInput: false,
      waktuInput: ''
    }
  ];

  // State aplikasi
  const state = {
    students: [],
    supervisors: [],
    filteredStudents: [],
    highlightIndex: -1,
    selectedStudent: null,
    verifiedSupervisor: '',
    preparedFile: null // { fileName, mimeType, base64, sizeLabel, previewUrl, isPdf }
  };

  // Elemen DOM
  const el = {
    schoolNameLabel: document.getElementById('schoolNameLabel'),
    academicYearLabel: document.getElementById('academicYearLabel'),
    connectionBadge: document.getElementById('connectionBadge'),
    demoBanner: document.getElementById('demoBanner'),
    globalError: document.getElementById('globalError'),
    globalErrorText: document.getElementById('globalErrorText'),
    retryLoadBtn: document.getElementById('retryLoadBtn'),

    stepper1: document.getElementById('stepper1'),
    stepper2: document.getElementById('stepper2'),
    stepper3: document.getElementById('stepper3'),

    step1Card: document.getElementById('step1Card'),
    step2Card: document.getElementById('step2Card'),
    step3Card: document.getElementById('step3Card'),

    studentSearchInput: document.getElementById('studentSearchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    studentDropdown: document.getElementById('studentDropdown'),
    studentCountHint: document.getElementById('studentCountHint'),
    resetStudentBtn: document.getElementById('resetStudentBtn'),

    studentInfoCard: document.getElementById('studentInfoCard'),
    infoNama: document.getElementById('infoNama'),
    infoKelas: document.getElementById('infoKelas'),
    infoDudi: document.getElementById('infoDudi'),
    infoAlamat: document.getElementById('infoAlamat'),
    infoPembimbingDudi: document.getElementById('infoPembimbingDudi'),

    alreadySubmittedBox: document.getElementById('alreadySubmittedBox'),
    alreadySubmittedText: document.getElementById('alreadySubmittedText'),

    verifyBox: document.getElementById('verifyBox'),
    supervisorSelect: document.getElementById('supervisorSelect'),
    verifyErrorBox: document.getElementById('verifyErrorBox'),
    verifyErrorText: document.getElementById('verifyErrorText'),
    verifyBtn: document.getElementById('verifyBtn'),

    verifiedBanner: document.getElementById('verifiedBanner'),
    verifiedSupervisorName: document.getElementById('verifiedSupervisorName'),

    gradeForm: document.getElementById('gradeForm'),
    nilaiInputs: [
      document.getElementById('nilai1'),
      document.getElementById('nilai2'),
      document.getElementById('nilai3'),
      document.getElementById('nilai4')
    ],
    totalPreview: document.getElementById('totalPreview'),
    averagePreview: document.getElementById('averagePreview'),

    dropzone: document.getElementById('dropzone'),
    proofFileInput: document.getElementById('proofFileInput'),
    dropzoneEmpty: document.getElementById('dropzoneEmpty'),
    dropzonePreview: document.getElementById('dropzonePreview'),
    previewImg: document.getElementById('previewImg'),
    previewPdfBadge: document.getElementById('previewPdfBadge'),
    previewFileName: document.getElementById('previewFileName'),
    previewFileSize: document.getElementById('previewFileSize'),
    removeFileBtn: document.getElementById('removeFileBtn'),

    confirmCheck: document.getElementById('confirmCheck'),
    submitErrorBox: document.getElementById('submitErrorBox'),
    submitErrorText: document.getElementById('submitErrorText'),
    submitBtn: document.getElementById('submitBtn'),

    recNama: document.getElementById('recNama'),
    recKelas: document.getElementById('recKelas'),
    recDudi: document.getElementById('recDudi'),
    recPembimbing: document.getElementById('recPembimbing'),
    recN1: document.getElementById('recN1'),
    recN2: document.getElementById('recN2'),
    recN3: document.getElementById('recN3'),
    recN4: document.getElementById('recN4'),
    recTotal: document.getElementById('recTotal'),
    recAvg: document.getElementById('recAvg'),
    recTime: document.getElementById('recTime'),
    recFileLink: document.getElementById('recFileLink'),
    newEntryBtn: document.getElementById('newEntryBtn')
  };

  function normalizeText(val) {
    return String(val || '').replace(/\s+/g, ' ').trim().toUpperCase();
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function setStepper(activeStep) {
    const steps = [el.stepper1, el.stepper2, el.stepper3];
    steps.forEach((stepEl, idx) => {
      const num = idx + 1;
      stepEl.classList.remove('active', 'done');
      if (num < activeStep) stepEl.classList.add('done');
      else if (num === activeStep) stepEl.classList.add('active');
    });
  }

  function setLoadingButton(btn, loading, loadingLabel, defaultLabel) {
    btn.disabled = loading;
    const span = btn.querySelector('.btn-text') || btn;
    span.textContent = loading ? loadingLabel : defaultLabel;
  }

  async function initData() {
    if (cfg.SCHOOL_NAME) el.schoolNameLabel.textContent = cfg.SCHOOL_NAME;
    if (cfg.ACADEMIC_YEAR) el.academicYearLabel.textContent = cfg.ACADEMIC_YEAR;

    el.globalError.classList.add('hidden');
    el.connectionBadge.className = 'status-pill status-loading';
    el.connectionBadge.textContent = 'Memuat data...';
    el.studentSearchInput.disabled = true;

    try {
      if (IS_DEMO) {
        el.demoBanner.classList.remove('hidden');
        el.connectionBadge.className = 'status-pill status-demo';
        el.connectionBadge.textContent = 'Mode Demo';

        const supSet = Array.from(new Set(DEMO_STUDENTS.map(s => s.pembimbingSekolah)))
          .sort((a, b) => a.localeCompare(b, 'id'));
        state.students = DEMO_STUDENTS.map(s => ({ ...s }));
        state.supervisors = supSet;
      } else {
        el.demoBanner.classList.add('hidden');
        const res = await fetch(APPS_SCRIPT_URL + '?action=init', { method: 'GET' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || 'Gagal memuat data dari Spreadsheet.');

        state.students = data.students || [];
        state.supervisors = data.supervisors || [];
        el.connectionBadge.className = 'status-pill status-connected';
        el.connectionBadge.textContent = 'Terhubung ke Spreadsheet';
      }

      populateSupervisors();
      el.studentSearchInput.disabled = false;
      el.studentCountHint.textContent =
        'Tersedia ' + state.students.length + ' peserta PKL. Ketik minimal 1 huruf untuk mencari nama Anda.';
    } catch (err) {
      el.connectionBadge.className = 'status-pill status-error';
      el.connectionBadge.textContent = 'Gagal Terhubung';
      el.globalErrorText.textContent =
        'Tidak dapat mengambil daftar siswa dari Google Spreadsheet: ' + (err.message || err);
      el.globalError.classList.remove('hidden');
      el.studentCountHint.textContent = 'Gagal memuat data peserta PKL.';
    }
  }

  function populateSupervisors() {
    el.supervisorSelect.innerHTML = '<option value="">-- Pilih Nama Pembimbing Sekolah Anda --</option>';
    state.supervisors.forEach(name => {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      el.supervisorSelect.appendChild(opt);
    });
  }

  // --- Searchable Student Combobox ---
  function renderDropdown(query) {
    const q = normalizeText(query);
    if (!q) {
      state.filteredStudents = state.students.slice(0, 30);
    } else {
      state.filteredStudents = state.students
        .filter(s =>
          normalizeText(s.nama).includes(q) ||
          normalizeText(s.kelas).includes(q) ||
          normalizeText(s.namaDudi).includes(q)
        )
        .slice(0, 40);
    }

    el.studentDropdown.innerHTML = '';
    state.highlightIndex = -1;

    if (state.filteredStudents.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'combobox-empty';
      emptyLi.textContent = 'Nama peserta tidak ditemukan.';
      el.studentDropdown.appendChild(emptyLi);
      el.studentDropdown.classList.remove('hidden');
      return;
    }

    state.filteredStudents.forEach((student, idx) => {
      const li = document.createElement('li');
      li.className = 'combobox-item';
      li.setAttribute('role', 'option');
      li.dataset.index = String(idx);

      const mainDiv = document.createElement('div');
      mainDiv.className = 'combobox-item-main';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'combobox-item-name';
      nameSpan.textContent = student.nama;

      const subSpan = document.createElement('span');
      subSpan.className = 'combobox-item-sub';
      subSpan.textContent = student.namaDudi || '-';

      mainDiv.appendChild(nameSpan);
      mainDiv.appendChild(subSpan);

      const rightBadge = document.createElement('span');
      if (student.sudahInput) {
        rightBadge.className = 'badge-done';
        rightBadge.textContent = 'Sudah Input';
      } else {
        rightBadge.className = 'badge-kelas';
        rightBadge.textContent = student.kelas || '-';
      }

      li.appendChild(mainDiv);
      li.appendChild(rightBadge);
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectStudent(student);
      });

      el.studentDropdown.appendChild(li);
    });

    el.studentDropdown.classList.remove('hidden');
  }

  function updateHighlight() {
    const items = el.studentDropdown.querySelectorAll('.combobox-item');
    items.forEach((item, idx) => {
      item.classList.toggle('highlighted', idx === state.highlightIndex);
      if (idx === state.highlightIndex) {
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function selectStudent(student) {
    state.selectedStudent = student;
    state.verifiedSupervisor = '';

    el.studentSearchInput.value = student.nama;
    el.studentDropdown.classList.add('hidden');
    el.clearSearchBtn.classList.remove('hidden');
    el.resetStudentBtn.classList.remove('hidden');

    el.infoNama.textContent = student.nama;
    el.infoKelas.textContent = student.kelas || '-';
    el.infoDudi.textContent = student.namaDudi || '-';
    el.infoAlamat.textContent = student.alamatDudi || '-';
    el.infoPembimbingDudi.textContent = student.pembimbingDudi || '-';
    el.studentInfoCard.classList.remove('hidden');

    el.verifyErrorBox.classList.add('hidden');
    el.verifiedBanner.classList.add('hidden');
    el.step2Card.classList.add('hidden');
    el.supervisorSelect.value = '';
    setStepper(1);

    if (student.sudahInput) {
      el.alreadySubmittedBox.classList.remove('hidden');
      el.alreadySubmittedText.textContent =
        'Nilai PKL untuk ' + student.nama + ' sudah tercatat' +
        (student.waktuInput ? ' pada ' + student.waktuInput : '') +
        '. Input hanya diperbolehkan 1 kali. Hubungi guru pembimbing atau admin jika perlu revisi.';
      el.verifyBox.classList.add('hidden');
    } else {
      el.alreadySubmittedBox.classList.add('hidden');
      el.verifyBox.classList.remove('hidden');
    }
  }

  function resetSelection() {
    state.selectedStudent = null;
    state.verifiedSupervisor = '';
    el.studentSearchInput.value = '';
    el.studentSearchInput.disabled = false;
    el.clearSearchBtn.classList.add('hidden');
    el.resetStudentBtn.classList.add('hidden');
    el.studentDropdown.classList.add('hidden');
    el.studentInfoCard.classList.add('hidden');
    el.alreadySubmittedBox.classList.add('hidden');
    el.verifyBox.classList.add('hidden');
    el.verifyErrorBox.classList.add('hidden');
    el.verifiedBanner.classList.add('hidden');
    el.step2Card.classList.add('hidden');
    el.step3Card.classList.add('hidden');
    el.step1Card.classList.remove('hidden');
    resetGradeForm();
    setStepper(1);
    el.studentSearchInput.focus();
  }

  // --- Verifikasi Pembimbing ---
  async function handleVerifySupervisor() {
    if (!state.selectedStudent) return;
    const picked = el.supervisorSelect.value;
    el.verifyErrorBox.classList.add('hidden');

    if (!picked) {
      el.verifyErrorText.textContent = 'Silakan pilih Nama Pembimbing Sekolah terlebih dahulu.';
      el.verifyErrorBox.classList.remove('hidden');
      return;
    }

    setLoadingButton(el.verifyBtn, true, 'Memeriksa...', 'Verifikasi Pembimbing');

    try {
      if (IS_DEMO) {
        if (normalizeText(picked) !== normalizeText(state.selectedStudent.pembimbingSekolah)) {
          throw new Error('Nama Pembimbing Sekolah tidak sesuai dengan data PKL Anda.');
        }
      } else {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'verify',
            rowIndex: state.selectedStudent.rowIndex,
            nama: state.selectedStudent.nama,
            pembimbingSekolah: picked
          })
        });
        const data = await res.json();
        if (!data.ok) {
          throw new Error(data.error || 'Verifikasi pembimbing gagal.');
        }
      }

      state.verifiedSupervisor = picked;
      el.verifyBox.classList.add('hidden');
      el.verifiedSupervisorName.textContent = picked;
      el.verifiedBanner.classList.remove('hidden');
      el.studentSearchInput.disabled = true;
      el.clearSearchBtn.classList.add('hidden');

      el.step2Card.classList.remove('hidden');
      setStepper(2);
      el.step2Card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      el.verifyErrorText.textContent = err.message || 'Gagal memverifikasi pembimbing.';
      el.verifyErrorBox.classList.remove('hidden');
    } finally {
      setLoadingButton(el.verifyBtn, false, 'Memeriksa...', 'Verifikasi Pembimbing');
    }
  }

  // --- Skor, Total & Rerata ---
  function updateAverage() {
    const vals = el.nilaiInputs.map(input => {
      const raw = input.value.trim();
      if (raw === '') return null;
      const num = Number(raw);
      const valid = !isNaN(num) && num >= 0 && num <= 100;
      input.classList.toggle('invalid', !valid);
      return valid ? num : null;
    });

    if (vals.every(v => v !== null)) {
      const total = Math.round((vals[0] + vals[1] + vals[2] + vals[3]) * 100) / 100;
      const avg = total / 4;
      if (el.totalPreview) el.totalPreview.textContent = total;
      el.averagePreview.textContent = avg.toFixed(2);
    } else {
      if (el.totalPreview) el.totalPreview.textContent = '-';
      el.averagePreview.textContent = '-';
    }
  }

  // --- Kompresi & Preview File ---
  function resetPreparedFile() {
    if (state.preparedFile && state.preparedFile.previewUrl) {
      URL.revokeObjectURL(state.preparedFile.previewUrl);
    }
    state.preparedFile = null;
    el.proofFileInput.value = '';
    el.dropzonePreview.classList.add('hidden');
    el.dropzoneEmpty.classList.remove('hidden');
    el.previewImg.classList.add('hidden');
    el.previewPdfBadge.classList.add('hidden');
  }

  function readAsBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = () => reject(new Error('Gagal membaca file.'));
      reader.readAsDataURL(blob);
    });
  }

  function compressImageIfNeeded(file) {
    return new Promise((resolve, reject) => {
      const maxDim = cfg.MAX_IMAGE_DIMENSION || 1600;
      const quality = cfg.JPEG_QUALITY || 0.82;
      const img = new Image();
      const objUrl = URL.createObjectURL(file);

      img.onload = async () => {
        try {
          let { width, height } = img;
          const needsResize = width > maxDim || height > maxDim;
          const needsCompress = needsResize || file.size > 500 * 1024;

          if (!needsCompress && (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')) {
            const base64 = await readAsBase64(file);
            resolve({
              blob: file,
              mimeType: file.type,
              base64,
              previewUrl: objUrl
            });
            return;
          }

          if (needsResize) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            async (compressedBlob) => {
              if (!compressedBlob) {
                URL.revokeObjectURL(objUrl);
                reject(new Error('Gagal memproses gambar.'));
                return;
              }
              const base64 = await readAsBase64(compressedBlob);
              URL.revokeObjectURL(objUrl);
              resolve({
                blob: compressedBlob,
                mimeType: 'image/jpeg',
                base64,
                previewUrl: URL.createObjectURL(compressedBlob)
              });
            },
            'image/jpeg',
            quality
          );
        } catch (err) {
          URL.revokeObjectURL(objUrl);
          reject(err);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        reject(new Error('File gambar rusak atau format tidak didukung oleh browser.'));
      };

      img.src = objUrl;
    });
  }

  async function handleFileSelected(file) {
    if (!file) return;
    el.submitErrorBox.classList.add('hidden');

    const isPdf = file.type === 'application/pdf';
    const isImage = file.type.startsWith('image/');

    if (!isPdf && !isImage) {
      el.submitErrorText.textContent = 'Format file harus berupa foto (JPG/PNG/WEBP) atau PDF.';
      el.submitErrorBox.classList.remove('hidden');
      return;
    }

    const maxPdfBytes = (cfg.MAX_PDF_MB || 5) * 1024 * 1024;
    if (isPdf && file.size > maxPdfBytes) {
      el.submitErrorText.textContent = 'Ukuran file PDF maksimal ' + (cfg.MAX_PDF_MB || 5) + ' MB.';
      el.submitErrorBox.classList.remove('hidden');
      return;
    }

    try {
      resetPreparedFile();

      if (isPdf) {
        const base64 = await readAsBase64(file);
        state.preparedFile = {
          fileName: file.name,
          mimeType: 'application/pdf',
          base64,
          sizeLabel: formatBytes(file.size),
          previewUrl: '',
          isPdf: true
        };
        el.previewPdfBadge.classList.remove('hidden');
        el.previewImg.classList.add('hidden');
      } else {
        const processed = await compressImageIfNeeded(file);
        state.preparedFile = {
          fileName: file.name,
          mimeType: processed.mimeType,
          base64: processed.base64,
          sizeLabel: formatBytes(processed.blob.size) +
            (processed.blob.size < file.size ? ' (dikompres dari ' + formatBytes(file.size) + ')' : ''),
          previewUrl: processed.previewUrl,
          isPdf: false
        };
        el.previewImg.src = processed.previewUrl;
        el.previewImg.classList.remove('hidden');
        el.previewPdfBadge.classList.add('hidden');
      }

      el.previewFileName.textContent = state.preparedFile.fileName;
      el.previewFileSize.textContent = state.preparedFile.sizeLabel;
      el.dropzoneEmpty.classList.add('hidden');
      el.dropzonePreview.classList.remove('hidden');
    } catch (err) {
      el.submitErrorText.textContent = err.message || 'Gagal memproses file bukti.';
      el.submitErrorBox.classList.remove('hidden');
    }
  }

  function resetGradeForm() {
    el.gradeForm.reset();
    el.nilaiInputs.forEach(i => i.classList.remove('invalid'));
    if (el.totalPreview) el.totalPreview.textContent = '-';
    el.averagePreview.textContent = '-';
    el.submitErrorBox.classList.add('hidden');
    resetPreparedFile();
  }

  // --- Submit Nilai ---
  async function handleSubmit(e) {
    e.preventDefault();
    el.submitErrorBox.classList.add('hidden');

    if (!state.selectedStudent || !state.verifiedSupervisor) {
      el.submitErrorText.textContent = 'Silakan pilih nama dan verifikasi pembimbing terlebih dahulu.';
      el.submitErrorBox.classList.remove('hidden');
      return;
    }

    const scores = [];
    for (let i = 0; i < el.nilaiInputs.length; i++) {
      const raw = el.nilaiInputs[i].value.trim();
      const num = Number(raw);
      if (raw === '' || isNaN(num) || num < 0 || num > 100) {
        el.nilaiInputs[i].classList.add('invalid');
        el.nilaiInputs[i].focus();
        el.submitErrorText.textContent = 'Nilai kategori ' + (i + 1) + ' wajib diisi angka 0 sampai 100.';
        el.submitErrorBox.classList.remove('hidden');
        return;
      }
      scores.push(Math.round(num * 100) / 100);
    }

    if (!state.preparedFile) {
      el.submitErrorText.textContent = 'Foto / scan bukti lembar daftar nilai wajib diunggah.';
      el.submitErrorBox.classList.remove('hidden');
      return;
    }

    if (!el.confirmCheck.checked) {
      el.submitErrorText.textContent = 'Centang pernyataan kebenaran data sebelum mengirim.';
      el.submitErrorBox.classList.remove('hidden');
      return;
    }

    setLoadingButton(el.submitBtn, true, 'Mengirim ke Spreadsheet...', 'Kirim Nilai PKL');

    try {
      let result;
      if (IS_DEMO) {
        await new Promise(r => setTimeout(r, 700));
        const avg = Math.round(((scores[0] + scores[1] + scores[2] + scores[3]) / 4) * 100) / 100;
        const nowStr = new Date().toLocaleString('id-ID');
        result = {
          ok: true,
          rataRata: avg,
          waktuInput: nowStr,
          fileUrl: '#'
        };
      } else {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'submit',
            rowIndex: state.selectedStudent.rowIndex,
            nama: state.selectedStudent.nama,
            pembimbingSekolah: state.verifiedSupervisor,
            nilai1: scores[0],
            nilai2: scores[1],
            nilai3: scores[2],
            nilai4: scores[3],
            fileName: state.preparedFile.fileName,
            mimeType: state.preparedFile.mimeType,
            fileBase64: state.preparedFile.base64
          })
        });
        result = await res.json();
        if (!result.ok) {
          throw new Error(result.error || 'Gagal menyimpan data ke Spreadsheet.');
        }
      }

      // Tandai di state lokal bahwa siswa ini sudah input
      state.selectedStudent.sudahInput = true;
      state.selectedStudent.waktuInput = result.waktuInput || '';

      // Isi tanda terima
      el.recNama.textContent = state.selectedStudent.nama;
      el.recKelas.textContent = state.selectedStudent.kelas || '-';
      el.recDudi.textContent = state.selectedStudent.namaDudi || '-';
      el.recPembimbing.textContent = state.verifiedSupervisor;
      el.recN1.textContent = scores[0];
      el.recN2.textContent = scores[1];
      el.recN3.textContent = scores[2];
      el.recN4.textContent = scores[3];
      const totalSkor = Math.round((scores[0] + scores[1] + scores[2] + scores[3]) * 100) / 100;
      if (el.recTotal) el.recTotal.textContent = totalSkor;
      el.recAvg.textContent = Number(result.rataRata).toFixed(2);
      el.recTime.textContent = result.waktuInput || '-';

      if (IS_DEMO) {
        el.recFileLink.textContent = 'Mode Demo (Tersimpan Lokal)';
        el.recFileLink.removeAttribute('href');
      } else {
        el.recFileLink.textContent = 'Lihat di Google Drive \u2197';
        el.recFileLink.href = result.fileUrl || '#';
      }

      el.step1Card.classList.add('hidden');
      el.step2Card.classList.add('hidden');
      el.step3Card.classList.remove('hidden');
      setStepper(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      el.submitErrorText.textContent = err.message || 'Terjadi kesalahan saat mengirim nilai.';
      el.submitErrorBox.classList.remove('hidden');
    } finally {
      setLoadingButton(el.submitBtn, false, 'Mengirim ke Spreadsheet...', 'Kirim Nilai PKL');
    }
  }

  // --- Event Listeners ---
  el.retryLoadBtn.addEventListener('click', initData);

  el.studentSearchInput.addEventListener('focus', () => {
    if (!el.studentSearchInput.disabled) {
      renderDropdown(el.studentSearchInput.value);
    }
  });

  el.studentSearchInput.addEventListener('input', () => {
    const val = el.studentSearchInput.value;
    el.clearSearchBtn.classList.toggle('hidden', !val);
    renderDropdown(val);
  });

  el.studentSearchInput.addEventListener('keydown', (e) => {
    if (el.studentDropdown.classList.contains('hidden')) return;
    const count = state.filteredStudents.length;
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
      if (state.filteredStudents[targetIdx]) {
        selectStudent(state.filteredStudents[targetIdx]);
      }
    } else if (e.key === 'Escape') {
      el.studentDropdown.classList.add('hidden');
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#studentCombobox')) {
      el.studentDropdown.classList.add('hidden');
    }
  });

  el.clearSearchBtn.addEventListener('click', resetSelection);
  el.resetStudentBtn.addEventListener('click', resetSelection);
  el.verifyBtn.addEventListener('click', handleVerifySupervisor);

  el.nilaiInputs.forEach(input => input.addEventListener('input', updateAverage));

  el.proofFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  });

  el.removeFileBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    resetPreparedFile();
  });

  el.dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    el.dropzone.classList.add('dragover');
  });

  el.dropzone.addEventListener('dragleave', () => {
    el.dropzone.classList.remove('dragover');
  });

  el.dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    el.dropzone.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  });

  el.gradeForm.addEventListener('submit', handleSubmit);
  el.newEntryBtn.addEventListener('click', resetSelection);

  initData();
})();
