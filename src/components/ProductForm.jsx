import { useState, useEffect } from 'react';

function ProductForm({ initialData, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: 'uncategorized',
    stock: 0,
  });

  // Prepopulate form saat mode edit (initialData berisi data produk yang dipilih)
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        price: initialData.price || '',
        description: initialData.description || '',
        category: initialData.category || 'uncategorized',
        stock: initialData.stock || 0,
      });
    } else {
      // Reset form saat mode tambah
      setFormData({ name: '', price: '', description: '', category: 'uncategorized', stock: 0 });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Nama produk wajib diisi!');
      return;
    }
    // Konversi price dan stock ke number sebelum dikirim
    onSubmit({
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
    });
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={{ marginTop: 0 }}>
        {initialData ? '✏️ Edit Produk' : '➕ Tambah Produk Baru'}
      </h3>

      <div style={styles.formGroup}>
        <label>Nama Produk *</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Masukkan nama produk..."
          style={styles.input}
          required
        />
      </div>

      <div style={styles.formRow}>
        <div style={{ ...styles.formGroup, flex: 1 }}>
          <label>Harga (Rp) *</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            placeholder="0"
            style={styles.input}
            min="0"
            required
          />
        </div>
        <div style={{ ...styles.formGroup, flex: 1 }}>
          <label>Stok</label>
          <input
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            placeholder="0"
            style={styles.input}
            min="0"
          />
        </div>
      </div>

      <div style={styles.formGroup}>
        <label>Kategori</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          style={styles.input}
        >
          <option value="uncategorized">Uncategorized</option>
          <option value="electronics">Electronics</option>
          <option value="clothing">Clothing</option>
          <option value="food">Food</option>
          <option value="books">Books</option>
        </select>
      </div>

      <div style={styles.formGroup}>
        <label>Deskripsi</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Masukkan deskripsi produk (opsional)..."
          style={styles.textarea}
          rows="3"
        />
      </div>

      <div style={styles.buttonGroup}>
        <button type="submit" disabled={loading} style={styles.btnSubmit}>
          {loading ? '⏳ Menyimpan...' : initialData ? '💾 Update' : '➕ Tambah'}
        </button>
        {initialData && (
          <button type="button" onClick={onCancel} style={styles.btnCancel}>
            ✖️ Batal
          </button>
        )}
      </div>
    </form>
  );
}

const styles = {
  form: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  formGroup: {
    marginBottom: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  formRow: {
    display: 'flex',
    gap: '14px',
  },
  input: {
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '5px',
    fontSize: '15px',
    width: '100%',
    boxSizing: 'border-box',
  },
  textarea: {
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '5px',
    fontSize: '15px',
    fontFamily: 'inherit',
    width: '100%',
    boxSizing: 'border-box',
    resize: 'vertical',
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    marginTop: '4px',
  },
  btnSubmit: {
    padding: '10px 24px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '15px',
  },
  btnCancel: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '15px',
  },
};

export default ProductForm;