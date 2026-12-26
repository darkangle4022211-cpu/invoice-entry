import React, { useState } from 'react';
import { 
  History, 
  Search, 
  Trash2, 
  Copy, 
  ExternalLink, 
  X, 
  Download, 
  Upload, 
  FileText,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { formatCurrency, formatDate, calculateInvoiceTotals } from '../utils/calculations';
import { exportAllDataAsJSON, importDataFromJSON } from '../utils/storage';

export default function InvoiceHistoryModal({
  isOpen,
  onClose,
  invoices,
  onLoadInvoice,
  onDuplicateInvoice,
  onDeleteInvoice,
  onRefreshHistory,
  currency,
  showToast,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  if (!isOpen) return null;

  const filtered = invoices.filter((inv) => {
    const q = search.toLowerCase();
    const matchSearch =
      (inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(q)) ||
      (inv.client?.name && inv.client.name.toLowerCase().includes(q)) ||
      (inv.referenceNumber && inv.referenceNumber.toLowerCase().includes(q));

    if (!matchSearch) return false;
    if (statusFilter === 'ALL') return true;
    return (inv.status || 'Draft').toUpperCase() === statusFilter;
  });

  // Calculate high-level stats
  const stats = invoices.reduce(
    (acc, inv) => {
      const totals = calculateInvoiceTotals(inv);
      acc.totalRevenue += totals.grandTotal;
      if (inv.status === 'Paid') acc.paidRevenue += totals.grandTotal;
      if (inv.status === 'Pending') acc.pendingRevenue += totals.balanceDue;
      return acc;
    },
    { totalRevenue: 0, paidRevenue: 0, pendingRevenue: 0 }
  );

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target.result;
      const success = importDataFromJSON(content);
      if (success) {
        showToast('Backup restored successfully!', 'success');
        onRefreshHistory();
      } else {
        showToast('Failed to import backup file. Check file format.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="modal-overlay" onClick={onClose} id="history-modal-overlay">
      <div 
        className="modal-container history-modal" 
        onClick={(e) => e.stopPropagation()}
        id="history-modal-container"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <History size={22} className="text-primary" />
            </div>
            <div>
              <h2 className="modal-title">Invoice Records & History</h2>
              <p className="modal-subtitle">Manage, duplicate, and track past invoices</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close modal" id="close-history-btn">
            <X size={20} />
          </button>
        </div>

        {/* Quick KPI stats bar */}
        <div className="history-stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Invoices</div>
            <div className="stat-value">{invoices.length}</div>
            <span className="stat-meta">Lifetime generated</span>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Volume</div>
            <div className="stat-value">{formatCurrency(stats.totalRevenue, currency)}</div>
            <span className="stat-meta">Sum of all records</span>
          </div>
          <div className="stat-card success-accent">
            <div className="stat-label">Paid Received</div>
            <div className="stat-value">{formatCurrency(stats.paidRevenue, currency)}</div>
            <span className="stat-meta">Settled invoices</span>
          </div>
          <div className="stat-card warning-accent">
            <div className="stat-label">Pending Balance</div>
            <div className="stat-value">{formatCurrency(stats.pendingRevenue, currency)}</div>
            <span className="stat-meta">Awaiting payment</span>
          </div>
        </div>

        <div className="modal-toolbar">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by invoice #, client, or PO..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="history-search-input"
            />
          </div>

          <div className="filter-pill-group">
            {['ALL', 'PAID', 'PENDING', 'DRAFT', 'OVERDUE'].map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="history-toolbar-actions">
            <button
              className="btn btn-secondary btn-sm"
              onClick={exportAllDataAsJSON}
              title="Download backup file of all invoices and catalog"
              id="export-backup-btn"
            >
              <Download size={15} />
              <span>Backup</span>
            </button>

            <label className="btn btn-secondary btn-sm cursor-pointer" title="Restore invoices from JSON">
              <Upload size={15} />
              <span>Restore</span>
              <input
                type="file"
                accept=".json"
                style={{ display: 'none' }}
                onChange={handleImport}
                id="restore-file-input"
              />
            </label>
          </div>
        </div>

        <div className="history-list-wrapper">
          {filtered.length === 0 ? (
            <div className="empty-history-state">
              <FileText size={40} className="empty-icon" />
              <p className="empty-title">No invoices found</p>
              <p className="empty-desc">
                {search || statusFilter !== 'ALL'
                  ? 'No invoices match your active filters.'
                  : 'Saved invoices will automatically appear here.'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="history-table" id="invoices-history-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Client Name</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th className="text-right">Grand Total</th>
                    <th className="text-right">Balance Due</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((inv) => {
                    const totals = calculateInvoiceTotals(inv);
                    const statusClass = (inv.status || 'Draft').toLowerCase();

                    return (
                      <tr key={inv.id} className="history-row" id={`history-row-${inv.id}`}>
                        <td>
                          <div className="inv-num-cell">
                            <strong>{inv.invoiceNumber || 'INV-DRAFT'}</strong>
                            {inv.referenceNumber && (
                              <span className="inv-po-sub">{inv.referenceNumber}</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="client-name-cell">
                            <span className="client-title">{inv.client?.name || 'Unnamed Client'}</span>
                            <span className="client-email">{inv.client?.email || '—'}</span>
                          </div>
                        </td>
                        <td>{formatDate(inv.issueDate)}</td>
                        <td>{formatDate(inv.dueDate)}</td>
                        <td>
                          <span className={`status-badge status-${statusClass}`}>
                            {inv.status || 'Draft'}
                          </span>
                        </td>
                        <td className="text-right font-semibold">
                          {formatCurrency(totals.grandTotal, inv.currency || currency)}
                        </td>
                        <td className="text-right">
                          {totals.balanceDue > 0 ? (
                            <span className="text-warning font-medium">
                              {formatCurrency(totals.balanceDue, inv.currency || currency)}
                            </span>
                          ) : (
                            <span className="text-success font-medium">Settled</span>
                          )}
                        </td>
                        <td>
                          <div className="table-actions-cell">
                            <button
                              className="btn btn-primary btn-xs"
                              onClick={() => {
                                onLoadInvoice(inv);
                                onClose();
                              }}
                              title="Open and edit this invoice"
                              id={`load-invoice-${inv.id}`}
                            >
                              <ExternalLink size={13} />
                              <span>Load</span>
                            </button>
                            <button
                              className="btn btn-secondary btn-xs"
                              onClick={() => {
                                onDuplicateInvoice(inv);
                                onClose();
                              }}
                              title="Duplicate as new invoice"
                              id={`dup-invoice-${inv.id}`}
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              className="btn-icon-subtle text-danger"
                              onClick={() => onDeleteInvoice(inv.id)}
                              title="Delete invoice"
                              id={`delete-invoice-${inv.id}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
