const API_URL = 'http://localhost:3000/api';
const messageArea = document.getElementById('message-area');

// Cache data untuk relasi dan form edit
let cacheAlat = [];
let cacheKategori = [];
let cachePeminjaman = [];

// Helper menampilkan pesan notifikasi
function showMessage(text, isSuccess = true) {
  if (!messageArea) {
    alert(text);
    return;
  }
  messageArea.innerHTML = `
    <div class="p-4 rounded-lg text-sm font-semibold ${
      isSuccess 
        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
        : 'bg-red-50 text-red-700 border border-red-200'
    }">
      ${text}
    </div>
  `;
  setTimeout(() => {
    messageArea.innerHTML = '';
  }, 4000);
}

// Helper format tanggal
function formatTanggalInput(tgl) {
  if (!tgl) return '';
  return String(tgl).includes('T') ? String(tgl).split('T')[0] : String(tgl);
}

// Jika status "Terlambat" atau "Dikembalikan", tanggal kembali HARUS ADA
function toggleTanggalKembali() {
  const statusSelect = document.getElementById('status');
  const wrapperTanggalKembali = document.getElementById('wrapper-tanggal-kembali');
  const inputTanggalKembali = document.getElementById('tanggal_kembali');

  if (!statusSelect || !wrapperTanggalKembali || !inputTanggalKembali) return;

  if (statusSelect.value === 'Dipinjam') {
    wrapperTanggalKembali.classList.add('hidden');
    inputTanggalKembali.removeAttribute('required');
    inputTanggalKembali.value = '';
  } else {
    wrapperTanggalKembali.classList.remove('hidden');
    inputTanggalKembali.setAttribute('required', 'required');
  }
}

function toggleUpdateTanggalKembali() {
  const updateStatusSelect = document.getElementById('update_status');
  const wrapperUpdateTanggalKembali = document.getElementById('wrapper-update-tanggal-kembali');
  const inputUpdateTanggalKembali = document.getElementById('update_tanggal_kembali');

  if (!updateStatusSelect || !wrapperUpdateTanggalKembali || !inputUpdateTanggalKembali) return;

  if (updateStatusSelect.value === 'Dipinjam') {
    wrapperUpdateTanggalKembali.classList.add('hidden');
    inputUpdateTanggalKembali.removeAttribute('required');
    inputUpdateTanggalKembali.value = '';
  } else {
    wrapperUpdateTanggalKembali.classList.remove('hidden');
    inputUpdateTanggalKembali.setAttribute('required', 'required');
  }
}

// Popup Modal
function bukaModal(idModal) {
  const modal = document.getElementById(idModal);
  if (modal) {
    modal.style.display = 'flex';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '50';
  }
}

function tutupModal(idModal) {
  const modal = document.getElementById(idModal);
  if (modal) {
    modal.style.display = 'none';
  }
}

// ==================== LOAD DATA ====================

// Kategori Alat
async function loadkategori_alat() {
  const kategoriSelect = document.getElementById('id_kategori');
  const updateKategoriSelect = document.getElementById('update_id_kategori_alat');
  const kategoriList = document.getElementById('kategori-list');

  try {
    const response = await fetch(`${API_URL}/kategori_alat`);
    const result = await response.json();
    const kategori = result.data || result;
    cacheKategori = Array.isArray(kategori) ? kategori : [];

    // Isi Dropdown Form Tambah Alat
    if (kategoriSelect) {
      kategoriSelect.innerHTML = '<option value="" disabled selected>-- Pilih Kategori --</option>';
      cacheKategori.forEach((item) => {
        const option = document.createElement('option');
        option.value = item.id_kategori;
        option.textContent = item.nama_kategori;
        kategoriSelect.appendChild(option);
      });
    }

    // Isi Dropdown Modal Edit Alat
    if (updateKategoriSelect) {
      updateKategoriSelect.innerHTML = '<option value="" disabled selected>-- Pilih Kategori --</option>';
      cacheKategori.forEach((item) => {
        const option = document.createElement('option');
        option.value = item.id_kategori;
        option.textContent = item.nama_kategori;
        updateKategoriSelect.appendChild(option);
      });
    }

    // Isi Tabel Kategori
    if (kategoriList) {
      kategoriList.innerHTML = '';
      if (cacheKategori.length > 0) {
        let no = 1;
        cacheKategori.forEach((item) => {
          kategoriList.innerHTML += `
            <tr class="hover:bg-gray-50 transition-colors">
              <td class="py-4 px-6">${no++}</td>
              <td class="py-4 px-6 font-medium text-gray-900">${item.nama_kategori}</td>
              <td class="py-4 px-6 text-gray-500">${item.deskripsi_kategori || item.deskripsi || '-'}</td>
              <td class="py-4 px-6 text-right space-x-2">
                <button type="button" onclick="bukaModalEditKategori(${item.id_kategori})" class="bg-sky-100 hover:bg-sky-200 text-sky-700 px-3 py-1 rounded-md text-xs font-semibold transition">
                  Edit
                </button>
                <button type="button" onclick="deleteKategori(${item.id_kategori})" class="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-md text-xs font-semibold transition">
                  Hapus
                </button>
              </td>
            </tr>
          `;
        });
      } else {
        kategoriList.innerHTML = '<tr><td colspan="4" class="py-4 px-6 text-center text-gray-500">Belum ada kategori.</td></tr>';
      }
    }
  } catch (error) {
    console.error('Error loadkategori:', error);
    if (kategoriSelect) kategoriSelect.innerHTML = '<option value="" disabled>Gagal memuat kategori</option>';
    if (kategoriList) kategoriList.innerHTML = '<tr><td colspan="4" class="py-4 px-6 text-center text-red-500">Koneksi backend terputus!</td></tr>';
  }
}

// Data Alat
async function loadalat() {
  const alatSelect = document.getElementById('id_alat');
  const updateAlatPeminjamanSelect = document.getElementById('update_id_alat_peminjaman');
  const alatList = document.getElementById('alat-list');

  try {
    // Pastikan cacheKategori terisi agar nama_kategori selalu muncul
    if (cacheKategori.length === 0) {
      await loadkategori_alat();
    }

    const response = await fetch(`${API_URL}/alat`);
    const result = await response.json();
    const daftarAlat = result.data || result;
    cacheAlat = Array.isArray(daftarAlat) ? daftarAlat : [];

    // Isi Dropdown Alat (peminjaman.html)
    if (alatSelect) {
      alatSelect.innerHTML = '<option value="" disabled selected>-- Pilih Alat --</option>';
      cacheAlat.forEach((alat) => {
        const option = document.createElement('option');
        option.value = alat.id_alat;
        option.textContent = `${alat.nama_alat} (Stok: ${alat.stok})`;
        alatSelect.appendChild(option);
      });
    }

    // Isi Dropdown Alat di Modal Edit Peminjaman
    if (updateAlatPeminjamanSelect) {
      updateAlatPeminjamanSelect.innerHTML = '<option value="" disabled selected>-- Pilih Alat --</option>';
      cacheAlat.forEach((alat) => {
        const option = document.createElement('option');
        option.value = alat.id_alat;
        option.textContent = `${alat.nama_alat} (Stok: ${alat.stok})`;
        updateAlatPeminjamanSelect.appendChild(option);
      });
    }

    // Isi Tabel Alat dengan Nama Kategori
    if (alatList) {
      alatList.innerHTML = '';
      if (cacheAlat.length > 0) {
        let no = 1;
        cacheAlat.forEach((alat) => {
          const kategoriObj = cacheKategori.find((k) => Number(k.id_kategori) === Number(alat.id_kategori));
          const namaKategori = alat.nama_kategori || (kategoriObj ? kategoriObj.nama_kategori : 'Tanpa Kategori');

          alatList.innerHTML += `
            <tr class="hover:bg-gray-50 transition-colors">
              <td class="py-4 px-6">${no++}</td>
              <td class="py-4 px-6 font-medium text-gray-900">${alat.nama_alat}</td>
              <td class="py-4 px-6">
                <span class="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium">
                  ${namaKategori}
                </span>
              </td>
              <td class="py-4 px-6 text-gray-500">${alat.kondisi || '-'}</td>
              <td class="py-4 px-6">${alat.stok}</td>
              <td class="py-4 px-6">${alat.lokasi || '-'}</td>
              <td class="py-4 px-6 text-right space-x-2">
                <button type="button" onclick="bukaModalEditAlat(${alat.id_alat})" class="bg-sky-100 hover:bg-sky-200 text-sky-700 px-3 py-1 rounded-md text-xs font-semibold transition">
                  Edit
                </button>
                <button type="button" onclick="deleteAlat(${alat.id_alat})" class="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-md text-xs font-semibold transition">
                  Hapus
                </button>
              </td>
            </tr>
          `;
        });
      } else {
        alatList.innerHTML = '<tr><td colspan="7" class="py-4 px-6 text-center text-gray-500">Belum ada data alat.</td></tr>';
      }
    }
  } catch (error) {
    console.error('Error loadalat:', error);
    if (alatList) {
      alatList.innerHTML = '<tr><td colspan="7" class="py-4 px-6 text-center text-red-500 font-medium">Koneksi backend terputus! Pastikan server berjalan di port 3000.</td></tr>';
    }
  }
}

// Data Peminjaman (Urutan: Nama Peminjam dulu, lalu Nama Alat)
async function loadpeminjaman() {
  const peminjamanList = document.getElementById('peminjaman-list');

  try {
    // Pastikan cacheAlat terisi agar nama alat bisa dicocokkan
    if (cacheAlat.length === 0) {
      await loadalat();
    }

    const response = await fetch(`${API_URL}/peminjaman`);
    const result = await response.json();
    const daftarPeminjaman = result.data || result;
    cachePeminjaman = Array.isArray(daftarPeminjaman) ? daftarPeminjaman : [];

    if (!peminjamanList) return;
    peminjamanList.innerHTML = '';

    if (cachePeminjaman.length > 0) {
      let no = 1;
      cachePeminjaman.forEach((peminjaman) => {
        let badgeClass = 'bg-amber-50 text-amber-700'; // Dipinjam
        if (peminjaman.status === 'Dikembalikan') {
          badgeClass = 'bg-emerald-50 text-emerald-700';
        } else if (peminjaman.status === 'Terlambat') {
          badgeClass = 'bg-red-50 text-red-700';
        }

        // Ambil nama alat dari response backend atau dari cacheAlat
        const alatObj = cacheAlat.find((a) => Number(a.id_alat) === Number(peminjaman.id_alat));
        const namaAlat = peminjaman.nama_alat || (alatObj ? alatObj.nama_alat : `Alat #${peminjaman.id_alat}`);

        peminjamanList.innerHTML += `
          <tr class="hover:bg-gray-50 transition-colors">
            <td class="py-4 px-6">${no++}</td>
            <td class="py-4 px-6 font-medium text-gray-900">${peminjaman.nama_peminjam}</td>
            <td class="py-4 px-6">${namaAlat}</td>
            <td class="py-4 px-6">${peminjaman.kelas || '-'}</td>
            <td class="py-4 px-6">${formatTanggalInput(peminjaman.tanggal_pinjam) || '-'}</td>
            <td class="py-4 px-6">${formatTanggalInput(peminjaman.tanggal_kembali) || '-'}</td>
            <td class="py-4 px-6">${peminjaman.jumlah}</td>
            <td class="py-4 px-6">
              <span class="px-2.5 py-1 ${badgeClass} rounded-full text-xs font-medium">
                ${peminjaman.status || '-'}
              </span>
            </td>
            <td class="py-4 px-6 text-right space-x-2">
              <button type="button" onclick="bukaModalEditPeminjaman(${peminjaman.id_peminjaman})" class="bg-sky-100 hover:bg-sky-200 text-sky-700 px-3 py-1 rounded-md text-xs font-semibold transition">
                Edit
              </button>
              <button type="button" onclick="deletePeminjaman(${peminjaman.id_peminjaman})" class="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-md text-xs font-semibold transition">
                Hapus
              </button>
            </td>
          </tr>
        `;
      });
    } else {
      peminjamanList.innerHTML = '<tr><td colspan="9" class="py-4 px-6 text-center text-gray-500">Belum ada data peminjaman.</td></tr>';
    }
  } catch (error) {
    console.error('Error loadpeminjaman:', error);
    if (peminjamanList) {
      peminjamanList.innerHTML = '<tr><td colspan="9" class="py-4 px-6 text-center text-red-500 font-medium">Koneksi backend terputus! Pastikan server berjalan di port 3000.</td></tr>';
    }
  }
}

// ==================== TAMBAH DATA ====================

// Tambah Alat
const formalat = document.getElementById('form-alat');
if (formalat) {
  formalat.addEventListener('submit', async function (event) {
    event.preventDefault();

    const alatData = {
      nama_alat: document.getElementById('nama_alat').value,
      kondisi: document.getElementById('kondisi').value,
      lokasi: document.getElementById('lokasi').value,
      stok: Number(document.getElementById('stok').value),
      id_kategori: Number(document.getElementById('id_kategori').value)
    };

    if (!alatData.id_kategori) {
      alert('Pilih kategori terlebih dahulu!');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/alat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alatData)
      });

      const result = await response.json();

      if (response.status === 201 || response.ok) {
        showMessage(`Berhasil: ${result.message || 'Alat ditambahkan'}`, true);
        formalat.reset();
        loadalat();
      } else {
        showMessage(`Gagal: ${result.message}`, false);
      }
    } catch (error) {
      showMessage('Koneksi gagal. Pastikan backend aktif.', false);
    }
  });
}

// Tambah Kategori
const formKategori = document.getElementById('form-kategori');
if (formKategori) {
  formKategori.addEventListener('submit', async function (event) {
    event.preventDefault();

    const descInput = document.getElementById('deskripsi_kategori') || document.getElementById('deskripsi');

    const kategoriData = {
      nama_kategori: document.getElementById('nama_kategori').value,
      deskripsi_kategori: descInput ? descInput.value : ''
    };

    try {
      const response = await fetch(`${API_URL}/kategori_alat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(kategoriData)
      });

      const result = await response.json();

      if (response.status === 201 || response.ok) {
        showMessage(`Berhasil: ${result.message || 'Kategori ditambahkan'}`, true);
        formKategori.reset();
        loadkategori_alat();
      } else {
        showMessage(`Gagal: ${result.message}`, false);
      }
    } catch (error) {
      showMessage('Koneksi gagal. Pastikan backend aktif.', false);
    }
  });
}

// Tambah Peminjaman
const formpeminjaman = document.getElementById('form-peminjaman');
if (formpeminjaman) {
  formpeminjaman.addEventListener('submit', async function (event) {
    event.preventDefault();

    const statusInput = document.getElementById('status');
    const statusValue = statusInput ? statusInput.value : 'Dipinjam';
    const tanggalKembaliValue = document.getElementById('tanggal_kembali').value;

    // Validasi wajib tanggal kembali jika status Terlambat atau Dikembalikan
    if ((statusValue === 'Terlambat' || statusValue === 'Dikembalikan') && !tanggalKembaliValue) {
      showMessage(`Gagal: Tanggal kembali harus diisi jika status "${statusValue}"!`, false);
      return;
    }

    const peminjamanData = {
      id_alat: Number(document.getElementById('id_alat').value),
      nama_peminjam: document.getElementById('nama_peminjam').value,
      kelas: document.getElementById('kelas').value,
      tanggal_pinjam: document.getElementById('tanggal_pinjam').value,
      tanggal_kembali: statusValue === 'Dipinjam' ? null : tanggalKembaliValue,
      jumlah: Number(document.getElementById('jumlah').value),
      status: statusValue
    };

    if (!peminjamanData.id_alat) {
      alert('Pilih alat terlebih dahulu!');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/peminjaman`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(peminjamanData)
      });

      const result = await response.json();

      if (response.status === 201 || response.ok) {
        showMessage(`Berhasil: ${result.message || 'Peminjaman dicatat'}`, true);
        formpeminjaman.reset();
        toggleTanggalKembali();
        loadpeminjaman();
        loadalat();
      } else {
        showMessage(`Gagal: ${result.message}`, false);
      }
    } catch (error) {
      showMessage('Koneksi gagal. Pastikan backend aktif.', false);
    }
  });
}

// ==================== HAPUS DATA ====================

// Gagal hapus alat karena memiliki riwayat peminjaman
async function deleteAlat(id) {
  if (!confirm('Yakin ingin menghapus alat ini?')) return;

  try {
    // Cek riwayat peminjaman terbaru dari API
    const cekResponse = await fetch(`${API_URL}/peminjaman`);
    if (cekResponse.ok) {
      const cekResult = await cekResponse.json();
      const daftarPeminjaman = cekResult.data || cekResult || [];
      const punyaRiwayat = daftarPeminjaman.some((p) => Number(p.id_alat) === Number(id));

      if (punyaRiwayat) {
        showMessage('Gagal menghapus alat karena alat ini masih memiliki riwayat peminjaman!', false);
        return;
      }
    }

    const response = await fetch(`${API_URL}/alat/${id}`, { method: 'DELETE' });
    const result = await response.json().catch(() => ({}));

    if (response.ok) {
      showMessage(result.message || 'Alat berhasil dihapus', true);
      loadalat();
    } else {
      const pesanError = result.message || '';
      if (
        pesanError.toLowerCase().includes('foreign key') ||
        pesanError.toLowerCase().includes('constraint') ||
        pesanError.toLowerCase().includes('peminjaman') ||
        response.status === 400 ||
        response.status === 409 ||
        response.status === 500
      ) {
        showMessage('Gagal menghapus alat karena memiliki riwayat peminjaman.', false);
      } else {
        showMessage(pesanError || 'Gagal menghapus alat.', false);
      }
    }
  } catch (error) {
    showMessage('Gagal menghapus alat. Periksa koneksi server.', false);
  }
}

async function deleteKategori(id) {
  if (!confirm('Yakin ingin menghapus kategori ini?')) return;
  try {
    const response = await fetch(`${API_URL}/kategori_alat/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (response.ok) {
      showMessage(result.message || 'Kategori dihapus', true);
      loadkategori_alat();
    } else {
      showMessage(result.message || 'Gagal menghapus kategori (mungkin masih digunakan oleh data alat).', false);
    }
  } catch (error) {
    showMessage('Gagal menghapus kategori.', false);
  }
}

async function deletePeminjaman(id) {
  if (!confirm('Yakin ingin menghapus data peminjaman ini?')) return;
  try {
    const response = await fetch(`${API_URL}/peminjaman/${id}`, { method: 'DELETE' });
    const result = await response.json();
    if (response.ok) {
      showMessage(result.message || 'Data peminjaman dihapus', true);
      loadpeminjaman();
      loadalat();
    } else {
      showMessage(result.message, false);
    }
  } catch (error) {
    showMessage('Gagal menghapus data peminjaman.', false);
  }
}

// ==================== MODAL & UPDATE DATA ====================

function bukaModalEditAlat(id) {
  const alat = cacheAlat.find((item) => item.id_alat == id);
  if (!alat) return;

  document.getElementById('update_id_alat').value = alat.id_alat;
  document.getElementById('update_nama_alat').value = alat.nama_alat || '';
  document.getElementById('update_id_kategori_alat').value = alat.id_kategori || '';
  document.getElementById('update_kondisi').value = alat.kondisi || '';
  document.getElementById('update_lokasi').value = alat.lokasi || '';
  document.getElementById('update_stok').value = alat.stok ?? 0;

  bukaModal('modal-alat');
}

function bukaModalEditKategori(id) {
  const kategori = cacheKategori.find((item) => item.id_kategori == id);
  if (!kategori) return;

  document.getElementById('update_id_kategori').value = kategori.id_kategori;
  document.getElementById('update_nama_kategori').value = kategori.nama_kategori || '';
  document.getElementById('update_deskripsi').value = kategori.deskripsi_kategori || kategori.deskripsi || '';

  bukaModal('modal-kategori');
}

function bukaModalEditPeminjaman(id) {
  const peminjaman = cachePeminjaman.find((item) => item.id_peminjaman == id);
  if (!peminjaman) return;

  document.getElementById('update_id_peminjaman').value = peminjaman.id_peminjaman;
  document.getElementById('update_id_alat_peminjaman').value = peminjaman.id_alat || '';
  document.getElementById('update_nama_peminjam').value = peminjaman.nama_peminjam || '';
  document.getElementById('update_kelas').value = peminjaman.kelas || '';
  document.getElementById('update_tanggal_pinjam').value = formatTanggalInput(peminjaman.tanggal_pinjam);
  document.getElementById('update_tanggal_kembali').value = formatTanggalInput(peminjaman.tanggal_kembali);
  document.getElementById('update_jumlah').value = peminjaman.jumlah ?? 1;
  document.getElementById('update_status').value = peminjaman.status || 'Dipinjam';

  // Atur tampil/sembunyi tanggal kembali sesuai status data yang diedit
  toggleUpdateTanggalKembali();

  bukaModal('modal-peminjaman');
}

// Update Alat
const formUpdateAlat = document.getElementById('form-update-alat');
if (formUpdateAlat) {
  formUpdateAlat.addEventListener('submit', async function (event) {
    event.preventDefault();

    const id = Number(document.getElementById('update_id_alat').value);
    const alatData = {
      id_alat: id,
      nama_alat: document.getElementById('update_nama_alat').value,
      kondisi: document.getElementById('update_kondisi').value,
      lokasi: document.getElementById('update_lokasi').value,
      stok: Number(document.getElementById('update_stok').value),
      id_kategori: Number(document.getElementById('update_id_kategori_alat').value)
    };

    try {
      const response = await fetch(`${API_URL}/alat/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alatData)
      });
      const result = await response.json();

      if (response.ok) {
        showMessage(result.message || 'Alat diperbarui', true);
        tutupModal('modal-alat');
        loadalat();
      } else {
        showMessage(result.message || 'Gagal memperbarui alat', false);
      }
    } catch (error) {
      showMessage('Gagal memperbarui alat.', false);
    }
  });
}

// Update Kategori
const formUpdateKategori = document.getElementById('form-update-kategori');
if (formUpdateKategori) {
  formUpdateKategori.addEventListener('submit', async function (event) {
    event.preventDefault();

    const id = Number(document.getElementById('update_id_kategori').value);
    const kategoriData = {
      id_kategori: id,
      nama_kategori: document.getElementById('update_nama_kategori').value,
      deskripsi_kategori: document.getElementById('update_deskripsi').value
    };

    try {
      const response = await fetch(`${API_URL}/kategori_alat/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(kategoriData)
      });
      const result = await response.json();

      if (response.ok) {
        showMessage(result.message || 'Kategori diperbarui', true);
        tutupModal('modal-kategori');
        loadkategori_alat();
        loadalat();
      } else {
        showMessage(result.message || 'Gagal memperbarui kategori', false);
      }
    } catch (error) {
      showMessage('Gagal memperbarui kategori.', false);
    }
  });
}

// Update Peminjaman
const formUpdatePeminjaman = document.getElementById('form-update-peminjaman');
if (formUpdatePeminjaman) {
  formUpdatePeminjaman.addEventListener('submit', async function (event) {
    event.preventDefault();

    const id = Number(document.getElementById('update_id_peminjaman').value);
    const statusUpdateValue = document.getElementById('update_status').value;
    const tanggalKembaliUpdate = document.getElementById('update_tanggal_kembali').value;

    // Validasi wajib tanggal kembali jika status Terlambat atau Dikembalikan
    if ((statusUpdateValue === 'Terlambat' || statusUpdateValue === 'Dikembalikan') && !tanggalKembaliUpdate) {
      showMessage(`Gagal: Tanggal kembali harus diisi jika status "${statusUpdateValue}"!`, false);
      return;
    }

    const peminjamanData = {
      id_peminjaman: id,
      id_alat: Number(document.getElementById('update_id_alat_peminjaman').value),
      nama_peminjam: document.getElementById('update_nama_peminjam').value,
      kelas: document.getElementById('update_kelas').value,
      tanggal_pinjam: document.getElementById('update_tanggal_pinjam').value,
      tanggal_kembali: statusUpdateValue === 'Dipinjam' ? null : tanggalKembaliUpdate,
      jumlah: Number(document.getElementById('update_jumlah').value),
      status: statusUpdateValue
    };

    try {
      const response = await fetch(`${API_URL}/peminjaman/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(peminjamanData)
      });
      const result = await response.json();

      if (response.ok) {
        showMessage(result.message || 'Data peminjaman diperbarui', true);
        tutupModal('modal-peminjaman');
        loadpeminjaman();
        loadalat();
      } else {
        showMessage(result.message || 'Gagal memperbarui peminjaman', false);
      }
    } catch (error) {
      showMessage('Gagal memperbarui peminjaman.', false);
    }
  });
}

// Tutup popup edit dengan tombol Escape
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') {
    tutupModal('modal-alat');
    tutupModal('modal-kategori');
    tutupModal('modal-peminjaman');
  }
});

// Jalankan berurutan saat halaman dimuat agar relasi kategori & alat siap
document.addEventListener('DOMContentLoaded', async () => {
  await loadkategori_alat();
  await loadalat();
  await loadpeminjaman();

  // Event listener untuk form tambah peminjaman
  const statusSelect = document.getElementById('status');
  if (statusSelect) {
    toggleTanggalKembali();
    statusSelect.addEventListener('change', toggleTanggalKembali);
  }

  // Event listener untuk modal update peminjaman
  const updateStatusSelect = document.getElementById('update_status');
  if (updateStatusSelect) {
    updateStatusSelect.addEventListener('change', toggleUpdateTanggalKembali);
  }
});