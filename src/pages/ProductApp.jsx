import { useState, useEffect, useCallback } from 'react';
import api from '../api/axiosInstance';
import ProductForm from '../components/ProductForm';
import ProductItem from '../components/ProductItem';

const CATEGORIES = ['all', 'electronics', 'clothing', 'food', 'books', 'uncategorized'];

function ProductApp() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // ── READ: Ambil semua produk ──────────────────────────
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // ← Tambah baris ini sementara untuk memperlambat loading
      await new Promise((resolve) => setTimeout(resolve, 3000)); // delay 3 detik

      const response = await api.get('/api/v1/products');
      setProducts(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal mengambil data. Pastikan backend berjalan.'
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ── CREATE: Tambah produk baru ────────────────────────
  const handleCreate = async (formData) => {
    try {
      setLoading(true);
      await api.post('/api/v1/products', formData);
      await fetchProducts();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Gagal menambah produk');
    } finally {
      setLoading(false);
    }
  };

  // ── UPDATE: Klik Edit → isi form dengan data produk ──
  const handleEdit = (product) => {
    setEditingProduct(product);
    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
  };

  const handleUpdate = async (formData) => {
    try {
      setLoading(true);
      await api.put(`/api/v1/products/${editingProduct.id}`, formData);
      setEditingProduct(null);
      await fetchProducts();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Gagal mengupdate produk');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => setEditingProduct(null);

  // ── DELETE: Hapus produk ──────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus produk ini?')) return;
    try {
      setLoading(true);
      await api.delete(`/api/v1/products/${id}`);
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus produk');
    } finally {
      setLoading(false);
    }
  };

  // ── TOGGLE: Ubah status isAvailable ──────────────────
const handleToggle = async (product) => {
  // Cegah mengaktifkan produk jika stok 0
  if (!product.isAvailable && product.stock <= 0) {
    setError('Tidak bisa mengaktifkan produk dengan stok 0. Tambah stok terlebih dahulu.');
    return;
  }
  try {
    setLoading(true);
    await api.put(`/api/v1/products/${product.id}`, {
      isAvailable: !product.isAvailable,
    });
    await fetchProducts();
  } catch (err) {
    setError(err.response?.data?.message || 'Gagal mengupdate status produk');
  } finally {
    setLoading(false);
  }
};

  // ── Filter: search + kategori ─────────────────────────
  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = categoryFilter === 'all' || p.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const totalProducts = products.length;
  const availableProducts = products.filter(
    (p) => p.isAvailable && p.stock > 0
  ).length;

  // ── Error state (saat loading awal gagal) ─────────────
  if (error && products.length === 0 && !loading) {
    return (
      <div style={styles.center}>
        <h2>⚠️ Terjadi Error</h2>
        <p style={{ color: '#dc3545' }}>{error}</p>
        <button
          onClick={() => { setError(null); fetchProducts(); }}
          style={styles.btnPrimary}
        >
          🔄 Coba Lagi
        </button>
      </div>
    );
  }

  // ── Loading state awal ─────────────────────────────────
  if (loading && products.length === 0) {
    return (
      <div style={styles.center}>
        <div style={styles.spinner}></div>
        <p>Memuat produk...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>🛍️ Product Manager</h1>

      {/* Statistik */}
      <div style={styles.stats}>
        <span>📦 Total: {totalProducts}</span>
        <span>✅ Tersedia: {availableProducts}</span>
        <span>❌ Tidak Tersedia: {totalProducts - availableProducts}</span>
        {loading && <span style={{ color: '#007bff' }}>⏳ Memperbarui...</span>}
      </div>

      {/* Banner error inline */}
      {error && (
        <div style={styles.errorBanner}>
          <span>⚠️ {error}</span>
          <button
            onClick={() => setError(null)}
            style={styles.btnDismiss}
          >
            ✖️
          </button>
        </div>
      )}

      {/* Form Add/Edit */}
      <div id="form-section">
        <ProductForm
          key={editingProduct?.id || 'create'}
          initialData={editingProduct}
          onSubmit={editingProduct ? handleUpdate : handleCreate}
          onCancel={handleCancelEdit}
          loading={loading}
        />
      </div>

      {/* Search + Refresh */}
      <div style={styles.searchRow}>
        <input
          type="text"
          placeholder="🔍 Cari produk berdasarkan nama..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
        <button onClick={fetchProducts} style={styles.btnRefresh}>
          🔄 Refresh
        </button>
      </div>

      {/* Filter Kategori */}
      <div style={styles.filterRow}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            style={categoryFilter === cat ? styles.btnActive : styles.btnFilter}
          >
            {cat === 'all'
              ? `Semua (${products.length})`
              : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* Daftar Produk */}
      {filteredProducts.length === 0 ? (
        <p style={styles.empty}>
          {products.length === 0
            ? '✨ Belum ada produk. Tambahkan produk baru!'
            : '🔍 Tidak ada produk yang cocok.'}
        </p>
      ) : (
        <div style={styles.grid}>
          {filteredProducts.map((product) => (
            <ProductItem
              key={product.id}
              product={product}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggle={handleToggle}
              loading={loading}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '24px 16px',
    fontFamily: 'Arial, sans-serif',
  },
  heading: {
    textAlign: 'center',
    marginBottom: '16px',
    color: '#222',
  },
  stats: {
    display: 'flex',
    gap: '20px',
    padding: '10px 16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '14px',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  errorBanner: {
    backgroundColor: '#fff3cd',
    color: '#856404',
    padding: '10px 16px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize: '14px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btnDismiss: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#856404',
  },
  searchRow: {
    display: 'flex',
    gap: '10px',
    marginBottom: '12px',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    padding: '10px 14px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    fontSize: '15px',
  },
  btnRefresh: {
    padding: '10px 16px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  filterRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '20px',
    flexWrap: 'wrap',
  },
  btnFilter: {
    padding: '7px 14px',
    backgroundColor: '#e9ecef',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  btnActive: {
    padding: '7px 14px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  center: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    textAlign: 'center',
    padding: '20px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #007bff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '12px',
  },
  btnPrimary: {
    padding: '10px 20px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '15px',
    marginTop: '10px',
  },
  empty: {
    textAlign: 'center',
    color: '#888',
    padding: '40px 0',
    fontSize: '16px',
  },
};

const styleEl = document.createElement('style');
styleEl.textContent = `@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`;
document.head.appendChild(styleEl);

export default ProductApp;