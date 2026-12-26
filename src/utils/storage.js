import { PRESET_PRODUCTS, createDefaultInvoice } from '../data/defaultInvoice';

const STORAGE_KEYS = {
  INVOICES: 'invoicely_invoices_v1',
  CURRENT_DRAFT: 'invoicely_current_draft_v1',
  PRODUCT_CATALOG: 'invoicely_catalog_v1',
  SETTINGS: 'invoicely_settings_v1',
};

export function getSavedInvoices() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.INVOICES);
    if (!data) {
      // Seed with initial invoice so user has data immediately
      const initial = createDefaultInvoice();
      saveInvoiceToHistory(initial);
      return [initial];
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load invoices from localStorage:', err);
    return [];
  }
}

export function saveInvoiceToHistory(invoice) {
  try {
    const list = getSavedInvoices();
    const index = list.findIndex((i) => i.id === invoice.id || (i.invoiceNumber && i.invoiceNumber === invoice.invoiceNumber));
    
    let updated;
    const toSave = {
      ...invoice,
      updatedAt: new Date().toISOString(),
    };

    if (index >= 0) {
      updated = [...list];
      updated[index] = toSave;
    } else {
      updated = [toSave, ...list];
    }

    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to save invoice to localStorage:', err);
    return null;
  }
}

export function deleteInvoiceFromHistory(id) {
  try {
    const list = getSavedInvoices();
    const updated = list.filter((i) => i.id !== id);
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to delete invoice:', err);
    return [];
  }
}

export function getSavedDraft() {
  try {
    const draft = localStorage.getItem(STORAGE_KEYS.CURRENT_DRAFT);
    return draft ? JSON.parse(draft) : null;
  } catch (err) {
    return null;
  }
}

export function saveDraft(invoice) {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_DRAFT, JSON.stringify(invoice));
  } catch (err) {
    console.error('Failed to save draft:', err);
  }
}

export function getProductCatalog() {
  try {
    const cat = localStorage.getItem(STORAGE_KEYS.PRODUCT_CATALOG);
    if (!cat) {
      localStorage.setItem(STORAGE_KEYS.PRODUCT_CATALOG, JSON.stringify(PRESET_PRODUCTS));
      return PRESET_PRODUCTS;
    }
    return JSON.parse(cat);
  } catch (err) {
    return PRESET_PRODUCTS;
  }
}

export function saveProductCatalog(products) {
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUCT_CATALOG, JSON.stringify(products));
  } catch (err) {
    console.error('Failed to save catalog:', err);
  }
}

export function exportAllDataAsJSON() {
  const data = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    invoices: getSavedInvoices(),
    catalog: getProductCatalog(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `invoicely_backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importDataFromJSON(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed.invoices && Array.isArray(parsed.invoices)) {
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(parsed.invoices));
    }
    if (parsed.catalog && Array.isArray(parsed.catalog)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCT_CATALOG, JSON.stringify(parsed.catalog));
    }
    return true;
  } catch (err) {
    console.error('Import failed:', err);
    return false;
  }
}
