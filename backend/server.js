import express from 'express';
import cors from 'cors';
import pool from './db.js';

const PORT = 3000;
const app = express();

app.use(express.json());
app.use(cors());

// Mengambil seluruh produk
app.get('/api/alat', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM alat ORDER BY id_alat ASC'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Gagal mengambil seluruh alat:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data alat'
    });
  }
});

// Mengambil data seluruh kategori
app.get('/api/kategori_alat', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM kategori_alat ORDER BY id_kategori ASC'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Gagal mengambil seluruh kategori:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data kategori'
    });
  }
});

// Peminjaman all (dengan JOIN agar nama_alat ikut terambil)
app.get('/api/peminjaman', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, a.nama_alat 
       FROM peminjaman p 
       LEFT JOIN alat a ON p.id_alat = a.id_alat 
       ORDER BY p.id_peminjaman ASC`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Gagal mengambil seluruh peminjaman:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data peminjaman'
    });
  }
});

// Mengambil satu produk berdasarkan ID
app.get('/api/alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID alat harus berupa bilangan bulat positif'
    });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM alat WHERE id_alat = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Alat tidak ditemukan'
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Gagal mengambil alat:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data alat'
    });
  }
});

// Kategori berdasarkan ID
app.get('/api/kategori_alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID kategori harus berupa bilangan bulat positif'
    });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM kategori_alat WHERE id_kategori = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Kategori tidak ditemukan'
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Gagal mengambil kategori:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data kategori'
    });
  }
});

// Peminjaman berdasarkan ID
app.get('/api/peminjaman/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID peminjaman harus berupa bilangan bulat positif'
    });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM peminjaman WHERE id_peminjaman = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Peminjaman tidak ditemukan'
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Gagal mengambil peminjaman:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat mengambil data peminjaman'
    });
  }
});

// Create alat
app.post('/api/alat', async (req, res) => {
  const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;

  if (!nama_alat || stok === undefined || stok < 0) {
    return res.status(400).json({
      message: 'Data alat tidak valid'
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO alat
      (id_kategori, nama_alat, kondisi, stok, lokasi)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        id_kategori,
        nama_alat.trim(),
        kondisi ? kondisi.trim() : null,
        stok,
        lokasi ? lokasi.trim() : null
      ]
    );
    res.status(201).json({
      message: 'Alat berhasil ditambahkan',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menambahkan alat:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat menambahkan alat'
    });
  }
});

// Create kategori
app.post('/api/kategori_alat', async (req, res) => {
  const { nama_kategori, deskripsi, deskripsi_kategori } = req.body;
  const ket = deskripsi_kategori || deskripsi;

  if (!nama_kategori) {
    return res.status(400).json({
      message: 'Data kategori tidak valid'
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO kategori_alat
      (nama_kategori, deskripsi)
      VALUES ($1, $2)
      RETURNING *`,
      [
        nama_kategori.trim(),
        ket ? ket.trim() : null
      ]
    );
    res.status(201).json({
      message: 'Kategori berhasil ditambahkan',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menambahkan kategori:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat menambahkan kategori'
    });
  }
});

// Create peminjaman
app.post('/api/peminjaman', async (req, res) => {
  const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;

  if (!id_alat || !nama_peminjam || !tanggal_pinjam) {
    return res.status(400).json({
      message: 'Data peminjaman tidak valid'
    });
  }

  if (status === 'Dikembalikan' && !tanggal_kembali) {
    return res.status(400).json({
      message: 'Tanggal kembali wajib diisi jika status Dikembalikan'
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO peminjaman
      (id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        id_alat,
        nama_peminjam.trim(),
        kelas ? kelas.trim() : null,
        tanggal_pinjam,
        tanggal_kembali || null,
        jumlah || 1,
        status || 'Dipinjam'
      ]
    );
    res.status(201).json({
      message: 'Peminjaman berhasil ditambahkan',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menambahkan peminjaman:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat menambahkan peminjaman'
    });
  }
});

// Update alat
app.put('/api/alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { id_alat, id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID alat tidak valid'
    });
  }

  try {
    const result = await pool.query(
      `UPDATE alat
      SET id_alat = $1,
          id_kategori = $2,
          nama_alat = $3,
          kondisi = $4,
          stok = $5,
          lokasi = $6
      WHERE id_alat = $7
      RETURNING *`,
      [
        id_alat || id,
        id_kategori,
        nama_alat ? nama_alat.trim() : nama_alat,
        kondisi ? kondisi.trim() : null,
        stok,
        lokasi,
        id
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Alat tidak ditemukan'
      });
    }
    res.status(200).json({
      message: 'Alat berhasil diperbarui',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal memperbarui alat:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat memperbarui alat'
    });
  }
});

// Update kategori
app.put('/api/kategori_alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { id_kategori, nama_kategori, deskripsi, deskripsi_kategori } = req.body;
  const ket = deskripsi_kategori || deskripsi;

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID kategori tidak valid'
    });
  }

  try {
    const result = await pool.query(
      `UPDATE kategori_alat
      SET id_kategori = $1,
          nama_kategori = $2,
          deskripsi = $3
      WHERE id_kategori = $4
      RETURNING *`,
      [
        id_kategori || id,
        nama_kategori ? nama_kategori.trim() : nama_kategori,
        ket ? ket.trim() : null,
        id
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Kategori tidak ditemukan'
      });
    }
    res.status(200).json({
      message: 'Kategori berhasil diperbarui',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal memperbarui kategori:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat memperbarui kategori'
    });
  }
});

// Update peminjaman
app.put('/api/peminjaman/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { id_peminjaman, id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID peminjaman tidak valid'
    });
  }

  try {
    const result = await pool.query(
      `UPDATE peminjaman
      SET id_peminjaman = $1,
          id_alat = $2,
          nama_peminjam = $3,
          kelas = $4,
          tanggal_pinjam = $5,
          tanggal_kembali = $6,
          jumlah = $7,
          status = $8
      WHERE id_peminjaman = $9
      RETURNING *`,
      [
        id_peminjaman || id,
        id_alat,
        nama_peminjam ? nama_peminjam.trim() : nama_peminjam,
        kelas ? kelas.trim() : null,
        tanggal_pinjam,
        tanggal_kembali || null,
        jumlah,
        status,
        id
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Peminjaman tidak ditemukan'
      });
    }
    res.status(200).json({
      message: 'Peminjaman berhasil diperbarui',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal memperbarui peminjaman:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat memperbarui peminjaman'
    });
  }
});

// Delete alat
app.delete('/api/alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID alat tidak valid'
    });
  }
  try {
    const result = await pool.query(
      'DELETE FROM alat WHERE id_alat = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Alat tidak ditemukan'
      });
    }
    res.status(200).json({
      message: 'Alat berhasil dihapus',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menghapus alat:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat menghapus alat'
    });
  }
});

// Delete kategori
app.delete('/api/kategori_alat/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID kategori tidak valid'
    });
  }
  try {
    const result = await pool.query(
      'DELETE FROM kategori_alat WHERE id_kategori = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Kategori tidak ditemukan'
      });
    }
    res.status(200).json({
      message: 'Kategori berhasil dihapus',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menghapus kategori:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat menghapus kategori'
    });
  }
});

// Delete peminjaman
app.delete('/api/peminjaman/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'ID peminjaman tidak valid'
    });
  }

  try {
    const result = await pool.query(
      'DELETE FROM peminjaman WHERE id_peminjaman = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Peminjaman tidak ditemukan'
      });
    }
    res.status(200).json({
      message: 'Peminjaman berhasil dihapus',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Gagal menghapus peminjaman:', error.message);
    res.status(500).json({
      message: 'Terjadi kesalahan saat menghapus peminjaman'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});