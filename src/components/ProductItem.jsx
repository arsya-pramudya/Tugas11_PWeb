function ProductItem({ product, onEdit, onDelete, onToggle, loading }) {
  const categoryColors = {
    electronics: '#007bff',
    clothing: '#e83e8c',
    food: '#fd7e14',
    books: '#6f42c1',
    uncategorized: '#6c757d',
  };

  const catColor = categoryColors[product.category] || '#6c757d';

  // ← PERUBAHAN: stok 0 atau kurang → otomatis tidak tersedia
  const effectiveAvailable = product.isAvailable && product.stock > 0;

  return (
    <div style={{ ...styles.card, opacity: effectiveAvailable ? 1 : 0.65 }}>

      {/* Header: Nama + Badge Kategori */}
      <div style={styles.cardHeader}>
        <h3 style={styles.productName}>{product.name}</h3>
        <span style={{ ...styles.catBadge, backgroundColor: catColor }}>
          {product.category}
        </span>
      </div>

      {/* Harga */}
      <p style={styles.price}>
        💰 Rp {Number(product.price).toLocaleString('id-ID')}
      </p>

      {/* Deskripsi */}
      {product.description && (
        <p style={styles.description}>{product.description}</p>
      )}

      {/* Stok & Status */}
      <div style={styles.metaRow}>
        {/* ← PERUBAHAN: warna stok merah jika 0 */}
        <span style={{
          ...styles.stock,
          color: product.stock <= 0 ? '#dc3545' : '#555',
          fontWeight: product.stock <= 0 ? 'bold' : 'normal',
        }}>
          📦 Stok: {product.stock}
        </span>

        {/* ← PERUBAHAN: badge pakai effectiveAvailable */}
        <span style={{
          ...styles.availBadge,
          backgroundColor: effectiveAvailable ? '#28a745' : '#dc3545',
        }}>
          {effectiveAvailable ? '✅ Tersedia' : '❌ Tidak Tersedia'}
        </span>

        {/* ← PERUBAHAN: tampilkan keterangan jika stok habis */}
        {product.stock <= 0 && (
          <span style={styles.outOfStockNote}>Stok habis</span>
        )}
      </div>

      {/* Tombol Aksi */}
      <div style={styles.actions}>
        {/* ← PERUBAHAN: tombol toggle disabled jika stok 0 dan mau diaktifkan */}
        <button
          onClick={() => onToggle(product)}
          style={{
            ...styles.btnToggle,
            backgroundColor: effectiveAvailable ? '#ffc107' : '#28a745',
            color: effectiveAvailable ? '#333' : 'white',
            opacity: (!effectiveAvailable && product.stock <= 0) ? 0.5 : 1,
            cursor: (!effectiveAvailable && product.stock <= 0) ? 'not-allowed' : 'pointer',
          }}
          disabled={loading || (!effectiveAvailable && product.stock <= 0)}
          title={
            !effectiveAvailable && product.stock <= 0
              ? 'Tambah stok dulu sebelum mengaktifkan'
              : ''
          }
        >
          {effectiveAvailable ? '🔒 Nonaktifkan' : '🔓 Aktifkan'}
        </button>

        <button
          onClick={() => onEdit(product)}
          style={styles.btnEdit}
          disabled={loading}
        >
          ✏️ Edit
        </button>

        <button
          onClick={() => onDelete(product.id)}
          style={styles.btnDelete}
          disabled={loading}
        >
          🗑️ Hapus
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    transition: 'opacity 0.2s',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '8px',
  },
  productName: {
    margin: 0,
    fontSize: '16px',
    color: '#333',
    flex: 1,
  },
  catBadge: {
    color: 'white',
    fontSize: '11px',
    padding: '3px 10px',
    borderRadius: '12px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    flexShrink: 0,
  },
  price: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#28a745',
  },
  description: {
    margin: 0,
    fontSize: '13px',
    color: '#666',
    lineHeight: '1.5',
  },
  metaRow: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  stock: {
    fontSize: '13px',
  },
  availBadge: {
    color: 'white',
    fontSize: '12px',
    padding: '3px 10px',
    borderRadius: '12px',
  },
  outOfStockNote: {
    fontSize: '11px',
    color: '#dc3545',
    fontStyle: 'italic',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    marginTop: '4px',
    flexWrap: 'wrap',
  },
  btnToggle: {
    padding: '6px 12px',
    border: 'none',
    borderRadius: '5px',
    fontSize: '12px',
    flex: 1,
  },
  btnEdit: {
    padding: '6px 12px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  btnDelete: {
    padding: '6px 12px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '12px',
  },
};

export default ProductItem;