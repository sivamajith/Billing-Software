import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const BILL_CATEGORIES = [
  { key: 'sales', label: 'Sales & Retail' },
  { key: 'quotes_dispatch', label: 'Quotes & Dispatch' },
  { key: 'purchases', label: 'Purchases' },
  { key: 'notes_receipts', label: 'Receipts, Notes & More' },
];

export const BILL_TYPES = [
  {
    key: 'tax_invoice',
    category: 'sales',
    popular: true,
    label: 'Tax Invoice',
    shortLabel: 'Tax GST',
    prefix: 'TAX',
    description: 'GST-compliant B2B/B2C invoice with CGST, SGST, IGST & HSN/SAC.',
    partyType: 'customer',
    allowGst: true,
    color: '#0D9488',
    defaultStatus: 'paid',
    defaultTerms: 'Subject to local jurisdiction. E. & O.E.',
  },
  {
    key: 'sales_invoice',
    category: 'sales',
    popular: true,
    label: 'Sales Invoice',
    shortLabel: 'Sales',
    prefix: 'SI',
    description: 'Standard bill for the sale of products or services to customers.',
    partyType: 'customer',
    allowGst: true,
    color: '#1472FF',
    defaultStatus: 'paid',
    defaultTerms: 'Goods once sold will not be taken back. Thank you for your business!',
  },
  {
    key: 'cash_memo',
    category: 'sales',
    popular: true,
    label: 'Cash Memo',
    shortLabel: 'Cash Memo',
    prefix: 'CM',
    description: 'Quick walk-in retail cash/UPI receipt for over-the-counter sales.',
    partyType: 'customer',
    allowGst: true,
    color: '#0284C7',
    defaultStatus: 'paid',
    defaultTerms: 'Cash received with thanks. Exchange within 7 days with original bill.',
  },
  {
    key: 'bill_of_supply',
    category: 'sales',
    popular: false,
    label: 'Bill of Supply',
    shortLabel: 'Bill of Supply',
    prefix: 'BOS',
    description: 'Used for sales where GST is not charged (composition / exempt supplies).',
    partyType: 'customer',
    allowGst: false,
    color: '#7C3AED',
    defaultStatus: 'paid',
    defaultTerms: 'Composition taxable person / Exempt supply. Not eligible to collect tax on supplies.',
  },
  {
    key: 'estimate',
    category: 'quotes_dispatch',
    popular: true,
    label: 'Estimate',
    shortLabel: 'Estimate',
    prefix: 'EST',
    description: 'Quick approximate cost estimate for repairs, services, or retail orders.',
    partyType: 'customer',
    allowGst: true,
    color: '#F59E0B',
    defaultStatus: 'draft',
    defaultTerms: 'This is only an estimate. Final bill may vary based on actuals.',
  },
  {
    key: 'quotation',
    category: 'quotes_dispatch',
    popular: true,
    label: 'Quotation',
    shortLabel: 'Quotation',
    prefix: 'QTN',
    description: 'Formal price quote sent to customers before confirming a sale.',
    partyType: 'customer',
    allowGst: true,
    color: '#D97706',
    defaultStatus: 'draft',
    defaultTerms: 'This quotation is valid for 15 days from the date of issue.',
  },
  {
    key: 'proforma_invoice',
    category: 'quotes_dispatch',
    popular: false,
    label: 'Proforma Invoice',
    shortLabel: 'Proforma',
    prefix: 'PI',
    description: 'Preliminary invoice issued before dispatch or advance payment.',
    partyType: 'customer',
    allowGst: true,
    color: '#2563EB',
    defaultStatus: 'sent',
    defaultTerms: 'This is a Proforma Invoice and not a demand for payment or tax credit.',
  },
  {
    key: 'delivery_challan',
    category: 'quotes_dispatch',
    popular: true,
    label: 'Delivery Challan',
    shortLabel: 'Challan',
    prefix: 'DC',
    description: 'Goods dispatch / transport document for stock movement or job work.',
    partyType: 'customer',
    allowGst: true,
    color: '#4F46E5',
    defaultStatus: 'sent',
    defaultTerms: 'Goods dispatched in good condition. Please verify quantity upon delivery.',
  },
  {
    key: 'purchase_order',
    category: 'purchases',
    popular: true,
    label: 'Purchase Order',
    shortLabel: 'PO',
    prefix: 'PO',
    description: 'Official order placed to a supplier for purchasing stock or services.',
    partyType: 'supplier',
    allowGst: true,
    color: '#10B981',
    defaultStatus: 'sent',
    defaultTerms: 'Please supply items as per agreed rates and delivery schedule.',
  },
  {
    key: 'purchase_invoice',
    category: 'purchases',
    popular: false,
    label: 'Purchase Invoice',
    shortLabel: 'Purchase',
    prefix: 'PUR',
    description: 'Records products or services purchased from suppliers.',
    partyType: 'supplier',
    allowGst: true,
    color: '#059669',
    defaultStatus: 'unpaid',
    defaultTerms: 'Recorded against supplier purchase order / delivery challan.',
  },
  {
    key: 'payment_receipt',
    category: 'notes_receipts',
    popular: true,
    label: 'Payment Receipt',
    shortLabel: 'Receipt',
    prefix: 'RCPT',
    description: 'Acknowledgment voucher for advance, partial, EMI, rent, or full payments.',
    partyType: 'customer',
    allowGst: false,
    color: '#16A34A',
    defaultStatus: 'paid',
    defaultTerms: 'Payment received with thanks. Subject to realization of cheque/instrument.',
  },
  {
    key: 'credit_note',
    category: 'notes_receipts',
    popular: false,
    label: 'Credit Note',
    shortLabel: 'Credit Note',
    prefix: 'CN',
    description: 'Reduces amount payable by a customer due to returns, discounts, or overbilling.',
    partyType: 'customer',
    allowGst: true,
    color: '#DC2626',
    defaultStatus: 'paid',
    defaultTerms: 'Credit amount adjusted against customer ledger / future invoices.',
  },
  {
    key: 'debit_note',
    category: 'notes_receipts',
    popular: false,
    label: 'Debit Note',
    shortLabel: 'Debit Note',
    prefix: 'DN',
    description: 'Records an increase in amount payable or reduction in supplier credit.',
    partyType: 'supplier',
    allowGst: true,
    color: '#EA580C',
    defaultStatus: 'unpaid',
    defaultTerms: 'Debit adjustment recorded against referenced invoice / supplier account.',
  },
  {
    key: 'recurring_invoice',
    category: 'notes_receipts',
    popular: false,
    label: 'Recurring / AMC',
    shortLabel: 'Recurring',
    prefix: 'REC',
    description: 'Subscription, AMC, rent, or monthly retainer service billing.',
    partyType: 'customer',
    allowGst: true,
    color: '#9333EA',
    defaultStatus: 'unpaid',
    defaultTerms: 'Recurring billing cycle. Please pay on or before the due date.',
  },
  {
    key: 'export_invoice',
    category: 'notes_receipts',
    popular: false,
    label: 'Export Invoice',
    shortLabel: 'Export',
    prefix: 'EXP',
    description: 'International export invoice (LUT / Zero-rated or IGST export supply).',
    partyType: 'customer',
    allowGst: true,
    color: '#0F766E',
    defaultStatus: 'sent',
    defaultTerms: 'Supply meant for export under LUT without payment of IGST / with IGST.',
  },
];

export const BILL_TYPE_MAP = BILL_TYPES.reduce((acc, item) => {
  acc[item.key] = item;
  return acc;
}, {});

export const getBillTypeMeta = (type) => BILL_TYPE_MAP[type] || BILL_TYPE_MAP.sales_invoice;

export const TEMPLATE_STYLES = [
  { key: 'modern', label: 'Modern Blue' },
  { key: 'classic', label: 'Classic GST' },
  { key: 'minimal', label: 'Minimal Clean' },
  { key: 'thermal', label: 'Thermal Compact' },
];

export const PAYMENT_STATUSES = [
  { value: 'paid', label: 'Paid', color: 'success' },
  { value: 'unpaid', label: 'Unpaid', color: 'warning' },
  { value: 'partial', label: 'Partial', color: 'info' },
  { value: 'sent', label: 'Sent', color: 'info' },
  { value: 'draft', label: 'Draft', color: 'default' },
  { value: 'overdue', label: 'Overdue', color: 'error' },
  { value: 'cancelled', label: 'Cancelled', color: 'default' },
];

export const calculateInvoiceTotals = (
  items = [],
  { invoiceType = 'sales_invoice', gstType = 'intra', overallDiscount = 0 } = {}
) => {
  const meta = getBillTypeMeta(invoiceType);
  const isExempt = !meta.allowGst || gstType === 'none';

  let subtotal = 0;
  let itemDiscountTotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  const computedItems = items.map((raw) => {
    const qty = Math.max(0, Number(raw.quantity) || 0);
    const price = Math.max(0, Number(raw.price) || 0);
    const lineGross = qty * price;
    const itemDisc = Math.min(lineGross, Math.max(0, Number(raw.discount) || 0));
    const taxable = Math.max(0, lineGross - itemDisc);
    const taxRate = isExempt ? 0 : Math.max(0, Number(raw.taxRate) || 0);
    const lineTax = (taxable * taxRate) / 100;

    let cgst = 0;
    let sgst = 0;
    let igst = 0;
    if (!isExempt && lineTax > 0) {
      if (gstType === 'inter') {
        igst = lineTax;
      } else {
        cgst = lineTax / 2;
        sgst = lineTax / 2;
      }
    }

    subtotal += lineGross;
    itemDiscountTotal += itemDisc;
    cgstTotal += cgst;
    sgstTotal += sgst;
    igstTotal += igst;

    return {
      ...raw,
      quantity: qty,
      price,
      discount: itemDisc,
      taxRate,
      tax: Number(lineTax.toFixed(2)),
      cgst: Number(cgst.toFixed(2)),
      sgst: Number(sgst.toFixed(2)),
      igst: Number(igst.toFixed(2)),
      total: Number((taxable + lineTax).toFixed(2)),
    };
  });

  const extraDiscount = Math.max(0, Number(overallDiscount) || 0);
  const totalDiscount = Number((itemDiscountTotal + extraDiscount).toFixed(2));
  const rawTax = Number((cgstTotal + sgstTotal + igstTotal).toFixed(2));
  const total = Math.max(0, Number((subtotal - totalDiscount + rawTax).toFixed(2)));

  return {
    items: computedItems,
    subtotal: Number(subtotal.toFixed(2)),
    discount: totalDiscount,
    cgstTotal: Number(cgstTotal.toFixed(2)),
    sgstTotal: Number(sgstTotal.toFixed(2)),
    igstTotal: Number(igstTotal.toFixed(2)),
    tax: rawTax,
    total,
  };
};

export const buildWhatsAppShareUrl = (invoice, shop) => {
  const meta = getBillTypeMeta(invoice.invoiceType);
  const companyName = invoice.companySnapshot?.name || shop?.name || 'Billing Pro';
  const isSupplier =
    invoice.partyType === 'supplier' ||
    invoice.invoiceType === 'purchase_invoice' ||
    invoice.invoiceType === 'purchase_order';
  const partyLabel = isSupplier ? 'Supplier' : 'Customer';

  const lines = [
    `*${meta.label}* - ${invoice.invoiceNumber}`,
    `From: ${companyName}`,
    `${partyLabel}: ${invoice.customerName || 'Walk-in'}`,
    `Date: ${new Date(invoice.issueDate || invoice.createdAt || Date.now()).toLocaleDateString('en-IN')}`,
    '',
    '*Items:*',
    ...(invoice.items || []).map(
      (it, idx) => `${idx + 1}. ${it.name} (${it.quantity} x ₹${Number(it.price || 0).toFixed(2)}) = ₹${Number(it.total || 0).toFixed(2)}`
    ),
    '',
    `Subtotal: ₹${Number(invoice.subtotal || 0).toFixed(2)}`,
    ...(Number(invoice.discount || 0) > 0 ? [`Discount: -₹${Number(invoice.discount).toFixed(2)}`] : []),
    ...(Number(invoice.tax || 0) > 0 ? [`GST/Tax: ₹${Number(invoice.tax).toFixed(2)}`] : []),
    `*Grand Total: ₹${Number(invoice.total || 0).toFixed(2)}*`,
    `Status: ${String(invoice.status || 'paid').toUpperCase()}`,
  ];

  const phone = (invoice.customerPhone || '').replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(lines.join('\n'));
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
};

export const exportBillElementToPDF = async (element, filename = 'invoice.pdf') => {
  if (!element) return;
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
  });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  pdf.save(filename);
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const triggerIframePrint = (htmlContent) => {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(htmlContent);
  doc.close();

  let printed = false;
  const runPrint = () => {
    if (printed) return;
    printed = true;
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }
  };

  const imgs = Array.from(doc.images || []);
  if (imgs.length === 0) {
    setTimeout(runPrint, 120);
  } else {
    let loaded = 0;
    const onDone = () => {
      loaded += 1;
      if (loaded >= imgs.length) setTimeout(runPrint, 120);
    };
    imgs.forEach((img) => {
      if (img.complete) onDone();
      else {
        img.onload = onDone;
        img.onerror = onDone;
      }
    });
    setTimeout(runPrint, 800);
  }
};

export const printBillElement = (element, title = 'Invoice', mode = 'a4') => {
  if (!element) return;
  const isThermal = mode === 'thermal80' || mode === 'thermal58';
  const pageSize = mode === 'thermal58' ? '58mm auto' : mode === 'thermal80' ? '80mm auto' : 'A4 portrait';
  const pageMargin = isThermal ? '2mm' : '10mm';

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: ${pageSize};
            margin: ${pageMargin};
          }
          body {
            margin: 0;
            padding: 0;
            font-family: ${isThermal ? "'Courier New', monospace" : "'Segoe UI', Roboto, Arial, sans-serif"};
            color: #0f172a;
            background: #ffffff;
          }
          .print-root {
            width: 100%;
            ${isThermal ? `max-width: ${mode === 'thermal58' ? '54mm' : '76mm'}; margin: 0 auto;` : ''}
          }
          .print-root > div {
            box-shadow: none !important;
            max-width: 100% !important;
            ${isThermal ? 'border: none !important; width: 100% !important; padding: 4px !important;' : ''}
          }
        </style>
      </head>
      <body>
        <div class="print-root">${element.outerHTML}</div>
      </body>
    </html>
  `;
  triggerIframePrint(html);
};

export const printBillDirect = (invoice, shop, mode = 'auto') => {
  if (!invoice) return;
  const effectiveMode =
    mode === 'auto'
      ? invoice.templateStyle === 'thermal'
        ? (shop?.settings?.thermalPrinterWidth === 58 ? 'thermal58' : 'thermal80')
        : 'a4'
      : mode;

  const meta = getBillTypeMeta(invoice.invoiceType);
  const accent = invoice.accentColor || meta.color || '#1472FF';
  const company = invoice.companySnapshot?.name
    ? invoice.companySnapshot
    : {
        name: shop?.name || 'Billing Pro',
        address: shop?.address || '',
        city: shop?.city || '',
        phone: shop?.phone || '',
        email: shop?.email || '',
        gstNumber: shop?.gstNumber || '',
        logo: shop?.logo || '',
      };

  const isSupplier =
    invoice.partyType === 'supplier' ||
    invoice.invoiceType === 'purchase_invoice' ||
    invoice.invoiceType === 'purchase_order';
  const partyLabel = isSupplier ? 'Supplier' : 'Customer';
  const isTaxExempt = !meta.allowGst;
  const isThermal = effectiveMode === 'thermal80' || effectiveMode === 'thermal58';
  const money = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const dateStr = new Date(invoice.issueDate || invoice.createdAt || Date.now()).toLocaleDateString('en-IN');

  if (isThermal) {
    const widthMm = effectiveMode === 'thermal58' ? '54mm' : '76mm';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(invoice.invoiceNumber)}</title>
          <style>
            * { box-sizing: border-box; }
            @page { size: ${effectiveMode === 'thermal58' ? '58mm' : '80mm'} auto; margin: 2mm; }
            body { margin: 0; padding: 0; font-family: 'Courier New', monospace; font-size: 11px; color: #000; background: #fff; }
            .wrap { width: ${widthMm}; margin: 0 auto; padding: 4px; }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .hr { border-top: 1px dashed #000; margin: 6px 0; }
            .row { display: flex; justify-content: space-between; gap: 6px; }
          </style>
        </head>
        <body>
          <div class="wrap">
            <div class="center">
              ${company.logo ? `<img src="${company.logo}" style="max-height:36px;max-width:100px;object-fit:contain;margin-bottom:4px;" />` : ''}
              <div class="bold" style="font-size:14px;">${escapeHtml(company.name)}</div>
              ${company.address ? `<div>${escapeHtml(company.address)}</div>` : ''}
              ${company.phone ? `<div>Tel: ${escapeHtml(company.phone)}</div>` : ''}
              ${company.gstNumber ? `<div>GSTIN: ${escapeHtml(company.gstNumber)}</div>` : ''}
            </div>
            <div class="hr"></div>
            <div class="center bold" style="font-size:12px;">${escapeHtml(meta.label.toUpperCase())}</div>
            <div>No: ${escapeHtml(invoice.invoiceNumber)}</div>
            <div>Date: ${escapeHtml(dateStr)}</div>
            <div>${partyLabel}: ${escapeHtml(invoice.customerName || 'Walk-in')}</div>
            ${invoice.customerPhone ? `<div>Ph: ${escapeHtml(invoice.customerPhone)}</div>` : ''}
            ${invoice.customerGstin ? `<div>GSTIN: ${escapeHtml(invoice.customerGstin)}</div>` : ''}
            <div class="hr"></div>
            ${(invoice.items || []).map((it) => `
              <div style="margin-bottom:4px;">
                <div class="bold">${escapeHtml(it.name || 'Item')}${it.hsnSac ? ` [${escapeHtml(it.hsnSac)}]` : ''}</div>
                <div class="row">
                  <span>${it.quantity} ${escapeHtml(it.unit || '')} x ${Number(it.price || 0).toFixed(2)}</span>
                  <span>${Number(it.total || 0).toFixed(2)}</span>
                </div>
              </div>
            `).join('')}
            <div class="hr"></div>
            <div class="row"><span>Subtotal:</span><span>${money(invoice.subtotal)}</span></div>
            ${Number(invoice.discount || 0) > 0 ? `<div class="row"><span>Discount:</span><span>-${money(invoice.discount)}</span></div>` : ''}
            ${!isTaxExempt && Number(invoice.cgstTotal || 0) > 0 ? `<div class="row"><span>CGST:</span><span>${money(invoice.cgstTotal)}</span></div>` : ''}
            ${!isTaxExempt && Number(invoice.sgstTotal || 0) > 0 ? `<div class="row"><span>SGST:</span><span>${money(invoice.sgstTotal)}</span></div>` : ''}
            ${!isTaxExempt && Number(invoice.igstTotal || 0) > 0 ? `<div class="row"><span>IGST:</span><span>${money(invoice.igstTotal)}</span></div>` : ''}
            ${!isTaxExempt && !invoice.cgstTotal && !invoice.sgstTotal && !invoice.igstTotal && Number(invoice.tax || 0) > 0 ? `<div class="row"><span>Tax:</span><span>${money(invoice.tax)}</span></div>` : ''}
            <div class="hr"></div>
            <div class="row bold" style="font-size:13px;"><span>TOTAL:</span><span>${money(invoice.total)}</span></div>
            <div class="row"><span>Status:</span><span>${escapeHtml(String(invoice.status || 'paid').toUpperCase())}</span></div>
            ${invoice.notes ? `<div class="hr"></div><div style="font-size:10px;">${escapeHtml(invoice.notes)}</div>` : ''}
            <div class="center" style="margin-top:8px;font-size:10px;">Thank you!</div>
          </div>
        </body>
      </html>
    `;
    triggerIframePrint(html);
    return;
  }

  // A4 Standard Print
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(meta.label)} - ${escapeHtml(invoice.invoiceNumber)}</title>
        <style>
          * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4 portrait; margin: 10mm; }
          body { margin: 0; font-family: 'Segoe UI', Roboto, Arial, sans-serif; color: #0f172a; font-size: 12.5px; background: #fff; }
          .sheet { width: 100%; border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; }
          .header { padding: 20px 24px; background: linear-gradient(135deg, ${accent} 0%, #0f295c 100%); color: #fff; display: flex; justify-content: space-between; align-items: flex-start; }
          .party { padding: 14px 24px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; gap: 16px; }
          table { width: 100%; border-collapse: collapse; }
          th { text-align: left; padding: 9px 8px; background: ${accent}15; border-bottom: 2px solid ${accent}; font-size: 12px; }
          td { padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 12px; }
          .num { text-align: right; }
          .totals { padding: 14px 24px 20px; display: flex; justify-content: space-between; gap: 20px; align-items: flex-end; }
          .box { width: 260px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; }
          .trow { display: flex; justify-content: space-between; margin-bottom: 5px; }
          .grand { border-top: 2px solid ${accent}; padding-top: 7px; margin-top: 6px; font-size: 15px; font-weight: 800; color: ${accent}; }
          .footer { padding: 10px 24px 14px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 11px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="header">
            <div style="display:flex;align-items:center;gap:12px;">
              ${company.logo ? `<img src="${company.logo}" style="width:52px;height:52px;object-fit:contain;background:#fff;border-radius:6px;padding:3px;" />` : ''}
              <div>
                <div style="font-size:19px;font-weight:800;">${escapeHtml(company.name)}</div>
                ${(company.address || company.city) ? `<div style="font-size:11.5px;opacity:0.9;">${escapeHtml([company.address, company.city].filter(Boolean).join(', '))}</div>` : ''}
                ${(company.phone || company.email) ? `<div style="font-size:11.5px;opacity:0.9;">${escapeHtml([company.phone ? `Ph: ${company.phone}` : '', company.email].filter(Boolean).join(' • '))}</div>` : ''}
                ${company.gstNumber ? `<div style="font-size:11.5px;font-weight:600;">GSTIN: ${escapeHtml(company.gstNumber)}</div>` : ''}
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:19px;font-weight:800;">${escapeHtml(meta.label.toUpperCase())}</div>
              <div style="font-weight:700;margin-top:3px;"># ${escapeHtml(invoice.invoiceNumber)}</div>
              <div style="font-size:11.5px;">Date: ${escapeHtml(dateStr)}</div>
              ${invoice.dueDate ? `<div style="font-size:11.5px;">Due: ${escapeHtml(new Date(invoice.dueDate).toLocaleDateString('en-IN'))}</div>` : ''}
              <div style="display:inline-block;margin-top:5px;padding:2px 9px;border-radius:999px;background:rgba(255,255,255,0.2);font-size:10.5px;font-weight:700;text-transform:uppercase;">${escapeHtml(invoice.status || 'paid')}</div>
            </div>
          </div>

          <div class="party">
            <div>
              <div style="font-size:10.5px;font-weight:700;color:#64748b;text-transform:uppercase;">${partyLabel} Details</div>
              <div style="font-size:14px;font-weight:700;margin-top:2px;">${escapeHtml(invoice.customerName || 'Walk-in Customer')}</div>
              ${invoice.customerAddress ? `<div>${escapeHtml(invoice.customerAddress)}</div>` : ''}
              ${(invoice.customerPhone || invoice.customerEmail) ? `<div>${escapeHtml([invoice.customerPhone, invoice.customerEmail].filter(Boolean).join(' • '))}</div>` : ''}
              ${invoice.customerGstin ? `<div style="font-weight:600;">GSTIN: ${escapeHtml(invoice.customerGstin)}</div>` : ''}
            </div>
            <div style="text-align:right;">
              ${invoice.placeOfSupply ? `<div><strong>Place of Supply:</strong> ${escapeHtml(invoice.placeOfSupply)}</div>` : ''}
              <div><strong>Tax Mode:</strong> ${isTaxExempt ? 'No Tax / Exempt' : invoice.gstType === 'inter' ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)'}</div>
              ${invoice.referenceNumber ? `<div><strong>Ref #:</strong> ${escapeHtml(invoice.referenceNumber)}</div>` : ''}
              ${invoice.reason ? `<div><strong>Reason:</strong> ${escapeHtml(invoice.reason)}</div>` : ''}
            </div>
          </div>

          <div style="padding:14px 24px;">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Item</th>
                  <th>HSN/SAC</th>
                  <th class="num">Qty</th>
                  <th class="num">Rate</th>
                  <th class="num">Disc</th>
                  ${!isTaxExempt ? '<th class="num">GST</th>' : ''}
                  <th class="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${(invoice.items || []).map((it, idx) => `
                  <tr>
                    <td>${idx + 1}</td>
                    <td style="font-weight:600;">${escapeHtml(it.name || 'Item')}</td>
                    <td>${escapeHtml(it.hsnSac || '-')}</td>
                    <td class="num">${it.quantity} ${escapeHtml(it.unit || '')}</td>
                    <td class="num">${money(it.price)}</td>
                    <td class="num">${money(it.discount || 0)}</td>
                    ${!isTaxExempt ? `<td class="num">${money(it.tax || 0)}${it.taxRate ? ` (${it.taxRate}%)` : ''}</td>` : ''}
                    <td class="num" style="font-weight:700;">${money(it.total)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="totals">
            <div style="flex:1;">
              ${invoice.notes ? `<div style="margin-bottom:6px;"><strong>Notes:</strong> ${escapeHtml(invoice.notes)}</div>` : ''}
              ${invoice.terms ? `<div style="font-size:11px;color:#475569;"><strong>Terms:</strong> ${escapeHtml(invoice.terms)}</div>` : ''}
            </div>
            <div class="box">
              <div class="trow"><span>Subtotal</span><span>${money(invoice.subtotal)}</span></div>
              ${Number(invoice.discount || 0) > 0 ? `<div class="trow" style="color:#dc2626;"><span>Discount</span><span>-${money(invoice.discount)}</span></div>` : ''}
              ${!isTaxExempt && Number(invoice.cgstTotal || 0) > 0 ? `<div class="trow"><span>CGST</span><span>${money(invoice.cgstTotal)}</span></div>` : ''}
              ${!isTaxExempt && Number(invoice.sgstTotal || 0) > 0 ? `<div class="trow"><span>SGST</span><span>${money(invoice.sgstTotal)}</span></div>` : ''}
              ${!isTaxExempt && Number(invoice.igstTotal || 0) > 0 ? `<div class="trow"><span>IGST</span><span>${money(invoice.igstTotal)}</span></div>` : ''}
              ${!isTaxExempt && !invoice.cgstTotal && !invoice.sgstTotal && !invoice.igstTotal && Number(invoice.tax || 0) > 0 ? `<div class="trow"><span>Tax / GST</span><span>${money(invoice.tax)}</span></div>` : ''}
              <div class="trow grand"><span>Grand Total</span><span>${money(invoice.total)}</span></div>
              ${Number(invoice.paidAmount || 0) > 0 ? `<div class="trow" style="margin-top:6px;font-size:11.5px;"><span>Paid (${escapeHtml(invoice.paymentMethod || 'cash')})</span><span>${money(invoice.paidAmount)}</span></div>` : ''}
              ${Number(invoice.total || 0) - Number(invoice.paidAmount || 0) > 0 && Number(invoice.paidAmount || 0) > 0 ? `<div class="trow" style="font-size:11.5px;color:#dc2626;font-weight:700;"><span>Balance Due</span><span>${money(Number(invoice.total || 0) - Number(invoice.paidAmount || 0))}</span></div>` : ''}
            </div>
          </div>

          <div class="footer">
            <span>Computer-generated ${escapeHtml(meta.label)}</span>
            <span style="font-weight:600;color:#0f172a;">For ${escapeHtml(company.name)} — Authorized Signatory</span>
          </div>
        </div>
      </body>
    </html>
  `;
  triggerIframePrint(html);
};
