export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar (USD)' },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR)' },
  { code: 'GBP', symbol: '£', name: 'British Pound (GBP)' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar (CAD)' },
  { code: 'AUD', symbol: 'AU$', name: 'Australian Dollar (AUD)' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen (JPY)' },
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee (PKR)' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham (AED)' },
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal (SAR)' },
];

export const PAYMENT_TERMS = [
  'Due on Receipt',
  'Net 7 Days',
  'Net 15 Days',
  'Net 30 Days',
  'Net 45 Days',
  'Net 60 Days',
];

export const TAX_PRESETS = [0, 5, 8, 10, 15, 18, 20];

export const PRESET_PRODUCTS = [
  {
    id: 'prod-1',
    sku: 'HW-KB-980',
    name: 'Ergonomic Wireless Mechanical Keyboard',
    description: 'Hot-swappable tactile brown switches with RGB backlight and Bluetooth 5.2',
    unitPrice: 129.00,
    taxRate: 10,
    category: 'Hardware',
  },
  {
    id: 'prod-2',
    sku: 'HW-MON-4K',
    name: '27" 4K UHD Pro IPS Display Monitor',
    description: '3840x2160 resolution, 99% sRGB color gamut, 90W USB-C PD power delivery',
    unitPrice: 449.00,
    taxRate: 10,
    category: 'Hardware',
  },
  {
    id: 'prod-3',
    sku: 'ACC-MS-22',
    name: 'Ultra-Precision Wireless Laser Mouse',
    description: '4000 DPI sensor, ergonomic thumb rest, multi-device fast pairing',
    unitPrice: 79.50,
    taxRate: 10,
    category: 'Accessories',
  },
  {
    id: 'prod-4',
    sku: 'AUD-NC-90',
    name: 'Active Noise-Cancelling Studio Headphones',
    description: 'Over-ear memory foam cushions, 40hr battery life, studio grade drivers',
    unitPrice: 220.00,
    taxRate: 10,
    category: 'Audio',
  },
  {
    id: 'prod-5',
    sku: 'ACC-HUB-7',
    name: 'Aluminum 7-in-1 USB-C Multiport Hub',
    description: '4K HDMI 60Hz, 100W PD charging, 3x USB 3.0 ports, SD/MicroSD reader',
    unitPrice: 59.90,
    taxRate: 10,
    category: 'Accessories',
  },
  {
    id: 'prod-6',
    sku: 'FUR-MAT-01',
    name: 'Large Premium Vegan Leather Desk Mat',
    description: '900x400mm waterproof non-slip surface with stitched edges',
    unitPrice: 35.00,
    taxRate: 5,
    category: 'Office',
  },
];

export const PRESET_CLIENTS = [
  {
    name: 'Acme Global Technologies Inc.',
    email: 'billing@acmeglobal.com',
    phone: '+1 (555) 234-8901',
    address: '450 Innovation Parkway, Suite 800\nSan Francisco, CA 94107\nUnited States',
    taxId: 'US-TAX-8892104',
  },
  {
    name: 'Nexus Digital Media Ltd.',
    email: 'accounts@nexusdigital.co.uk',
    phone: '+44 20 7946 0921',
    address: '12 Silicon Wharf, Shoreditch\nLondon EC2A 4NE\nUnited Kingdom',
    taxId: 'GB-VAT-9923847',
  },
  {
    name: 'Apex Retail Distribution Co.',
    email: 'finance@apexretail.com',
    phone: '+1 (416) 555-0199',
    address: '77 Bay Street, Floor 14\nToronto, ON M5J 2R8\nCanada',
    taxId: 'CA-GST-4402918',
  },
];

export const createDefaultInvoice = () => {
  const today = new Date();
  const dueDate = new Date();
  dueDate.setDate(today.getDate() + 30);

  const formatDate = (d) => d.toISOString().split('T')[0];

  return {
    id: 'inv-' + Date.now(),
    invoiceNumber: 'INV-2026-0042',
    referenceNumber: 'PO-98210',
    issueDate: formatDate(today),
    dueDate: formatDate(dueDate),
    paymentTerms: 'Net 30 Days',
    status: 'Pending', // 'Draft', 'Pending', 'Paid', 'Overdue'
    currency: 'USD',

    // Company / Sender
    sender: {
      name: 'Vortex Dynamics Inc.',
      email: 'invoicing@vortexdynamics.io',
      phone: '+1 (800) 555-0188',
      taxId: 'US-EIN-94-2847291',
      website: 'www.vortexdynamics.io',
      address: '100 Tech Frontier Boulevard, Suite 500\nAustin, TX 78701\nUnited States',
    },

    // Client / Recipient
    client: {
      name: 'Acme Global Technologies Inc.',
      email: 'billing@acmeglobal.com',
      phone: '+1 (555) 234-8901',
      taxId: 'US-TAX-8892104',
      address: '450 Innovation Parkway, Suite 800\nSan Francisco, CA 94107\nUnited States',
      shippingAddress: '',
      hasDifferentShipping: false,
    },

    // Line Items
    items: [
      {
        id: 'item-1',
        sku: 'HW-MON-4K',
        name: '27" 4K UHD Pro IPS Display Monitor',
        description: '3840x2160 resolution, 99% sRGB color gamut, 90W USB-C PD power delivery',
        quantity: 2,
        unitPrice: 449.00,
        discount: 5, // %
        discountType: 'percent',
        taxRate: 10, // %
      },
      {
        id: 'item-2',
        sku: 'HW-KB-980',
        name: 'Ergonomic Wireless Mechanical Keyboard',
        description: 'Hot-swappable tactile brown switches with RGB backlight and Bluetooth 5.2',
        quantity: 3,
        unitPrice: 129.00,
        discount: 0,
        discountType: 'percent',
        taxRate: 10,
      },
      {
        id: 'item-3',
        sku: 'ACC-HUB-7',
        name: 'Aluminum 7-in-1 USB-C Multiport Hub',
        description: '4K HDMI 60Hz, 100W PD charging, 3x USB 3.0 ports, SD/MicroSD reader',
        quantity: 4,
        unitPrice: 59.90,
        discount: 10,
        discountType: 'percent',
        taxRate: 10,
      },
    ],

    // Global adjustments
    globalDiscount: 0,
    globalDiscountType: 'percent', // 'percent' or 'fixed'
    shippingFee: 35.00,
    amountPaid: 0.00,

    // Notes & Payment instructions
    paymentDetails: 'Bank of America\nAccount: 4882-9912-3001\nRouting: 121000358\nSwift/BIC: BOFAUS3N\nBeneficiary: Vortex Dynamics Inc.',
    notes: 'Thank you for your business! Please quote invoice number on all bank transfer remittances.',
    terms: 'Payment is strictly due within 30 days of invoice date. Overdue accounts are subject to a 1.5% monthly late finance charge.',
  };
};
