import React, { useState } from 'react';
import { Package, Plus, Search, Trash2, Edit2, Check, X, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../utils/calculations';

export default function ProductCatalogModal({
  isOpen,
  onClose,
  catalog,
  onUpdateCatalog,
  onSelectProduct,
  currency,
}) {
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    unitPrice: '',
    taxRate: 10,
    category: 'General',
  });

  if (!isOpen) return null;

  const filtered = catalog.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.sku && p.sku.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
    );
  });

  const handleStartAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      sku: 'SKU-' + Math.floor(1000 + Math.random() * 9000),
      name: '',
      description: '',
      unitPrice: '',
      taxRate: 10,
      category: 'General',
    });
  };

  const handleStartEdit = (prod) => {
    setIsAdding(false);
    setEditingId(prod.id);
    setFormData({
      sku: prod.sku || '',
      name: prod.name || '',
      description: prod.description || '',
      unitPrice: prod.unitPrice,
      taxRate: prod.taxRate || 0,
      category: prod.category || 'General',
    });
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.unitPrice) return;

    const priceNum = parseFloat(formData.unitPrice) || 0;
    const taxNum = parseFloat(formData.taxRate) || 0;

    let updated;
    if (editingId) {
      updated = catalog.map((p) =>
        p.id === editingId
          ? {
              ...p,
              ...formData,
              unitPrice: priceNum,
              taxRate: taxNum,
            }
          : p
      );
    } else {
      const newProd = {
        id: 'prod-' + Date.now(),
        ...formData,
        unitPrice: priceNum,
        taxRate: taxNum,
      };
      updated = [newProd, ...catalog];
    }

    onUpdateCatalog(updated);
    setIsAdding(false);
    setEditingId(null);
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Remove this product from your catalog?')) {
      const updated = catalog.filter((p) => p.id !== id);
      onUpdateCatalog(updated);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} id="catalog-modal-overlay">
      <div 
        className="modal-container catalog-modal" 
        onClick={(e) => e.stopPropagation()}
        id="catalog-modal-container"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <Package size={22} className="text-primary" />
            </div>
            <div>
              <h2 className="modal-title">Product & Service Catalog</h2>
              <p className="modal-subtitle">Save reusable items to insert them into invoices with 1-click</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close modal" id="close-catalog-btn">
            <X size={20} />
          </button>
        </div>

        <div className="modal-toolbar">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, SKU or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="catalog-search-input"
            />
          </div>
          {!isAdding && !editingId && (
            <button
              className="btn btn-primary btn-sm"
              onClick={handleStartAdd}
              id="add-catalog-item-btn"
            >
              <Plus size={16} />
              <span>Add New Product</span>
            </button>
          )}
        </div>

        {(isAdding || editingId) && (
          <form className="catalog-form-card animate-fade-in" onSubmit={handleSaveProduct} id="catalog-form">
            <div className="form-card-title">
              {editingId ? 'Edit Product' : 'Create New Catalog Item'}
            </div>
            <div className="form-grid-3">
              <div className="form-field">
                <label>Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ergonomic Office Chair"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  id="prod-form-name"
                />
              </div>
              <div className="form-field">
                <label>SKU / Product Code</label>
                <input
                  type="text"
                  placeholder="e.g. FUR-CHR-01"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  id="prod-form-sku"
                />
              </div>
              <div className="form-field">
                <label>Category</label>
                <input
                  type="text"
                  placeholder="e.g. Furniture / Hardware"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  id="prod-form-category"
                />
              </div>
            </div>

            <div className="form-grid-3">
              <div className="form-field">
                <label>Unit Price ({currency}) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                  value={formData.unitPrice}
                  onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                  id="prod-form-price"
                />
              </div>
              <div className="form-field">
                <label>Default Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="10"
                  value={formData.taxRate}
                  onChange={(e) => setFormData({ ...formData, taxRate: e.target.value })}
                  id="prod-form-tax"
                />
              </div>
              <div className="form-field">
                <label>Description / Specs</label>
                <input
                  type="text"
                  placeholder="Brief specifications or features..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  id="prod-form-desc"
                />
              </div>
            </div>

            <div className="form-actions-right">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" id="save-prod-btn">
                <Check size={16} />
                <span>{editingId ? 'Update Product' : 'Save to Catalog'}</span>
              </button>
            </div>
          </form>
        )}

        <div className="catalog-list-container">
          {filtered.length === 0 ? (
            <div className="empty-catalog-state">
              <Package size={40} className="empty-icon" />
              <p className="empty-title">No products found</p>
              <p className="empty-desc">
                {search ? 'Try changing your search terms.' : 'Add your first product to streamline invoice entry.'}
              </p>
            </div>
          ) : (
            <div className="catalog-grid">
              {filtered.map((item) => (
                <div key={item.id} className="catalog-card" id={`catalog-card-${item.id}`}>
                  <div className="catalog-card-top">
                    <div>
                      {item.sku && <span className="catalog-sku-badge">{item.sku}</span>}
                      {item.category && <span className="catalog-cat-badge">{item.category}</span>}
                    </div>
                    <div className="catalog-card-actions">
                      <button
                        className="btn-icon-subtle"
                        title="Edit Product"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEdit(item);
                        }}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="btn-icon-subtle text-danger"
                        title="Delete Product"
                        onClick={(e) => handleDelete(item.id, e)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <h4 className="catalog-prod-name">{item.name}</h4>
                  {item.description && (
                    <p className="catalog-prod-desc">{item.description}</p>
                  )}

                  <div className="catalog-card-bottom">
                    <div className="catalog-price-info">
                      <span className="catalog-price">{formatCurrency(item.unitPrice, currency)}</span>
                      {item.taxRate > 0 && (
                        <span className="catalog-tax-hint">+{item.taxRate}% tax</span>
                      )}
                    </div>
                    <button
                      className="btn btn-outline-primary btn-xs"
                      onClick={() => {
                        onSelectProduct(item);
                        onClose();
                      }}
                      id={`insert-item-${item.id}`}
                    >
                      <span>Insert</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
