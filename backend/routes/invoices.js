const express = require('express');
const PDFDocument = require('pdfkit');
const twilio = require('twilio');
const Invoice = require('../models/Invoice');
const Shop = require('../models/Shop');
const { protect, shopAccess, checkShopForUser } = require('../middleware/auth');

const router = express.Router();

// Email functionality removed. Use SMS/WhatsApp (Twilio) for notifications.

const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN ?
  twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN) : null;

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

// Email message builder removed with email feature deprecation

const BILL_TYPE_CONFIG = {
  sales_invoice: { label: 'SALES INVOICE', prefix: 'SI', allowGst: true },
  tax_invoice: { label: 'TAX INVOICE', prefix: 'TAX', allowGst: true },
  cash_memo: { label: 'CASH MEMO', prefix: 'CM', allowGst: true },
  bill_of_supply: { label: 'BILL OF SUPPLY', prefix: 'BOS', allowGst: false },
  estimate: { label: 'ESTIMATE', prefix: 'EST', allowGst: true },
  quotation: { label: 'QUOTATION', prefix: 'QTN', allowGst: true },
  proforma_invoice: { label: 'PROFORMA INVOICE', prefix: 'PI', allowGst: true },
  delivery_challan: { label: 'DELIVERY CHALLAN', prefix: 'DC', allowGst: true },
  purchase_order: { label: 'PURCHASE ORDER', prefix: 'PO', allowGst: true },
  purchase_invoice: { label: 'PURCHASE INVOICE', prefix: 'PUR', allowGst: true },
  payment_receipt: { label: 'PAYMENT RECEIPT', prefix: 'RCPT', allowGst: false },
  credit_note: { label: 'CREDIT NOTE', prefix: 'CN', allowGst: true },
  debit_note: { label: 'DEBIT NOTE', prefix: 'DN', allowGst: true },
  recurring_invoice: { label: 'RECURRING INVOICE', prefix: 'REC', allowGst: true },
  export_invoice: { label: 'EXPORT INVOICE', prefix: 'EXP', allowGst: true },
};

const getBillTypeMeta = (invoiceType) => BILL_TYPE_CONFIG[invoiceType] || BILL_TYPE_CONFIG.sales_invoice;

const createInvoicePDFBuffer = async (invoice, shop) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  const buffers = [];
  doc.on('data', (chunk) => buffers.push(chunk));

  const meta = getBillTypeMeta(invoice.invoiceType);
  const company = invoice.companySnapshot?.name ? invoice.companySnapshot : shop || {};
  const isSupplier =
    invoice.partyType === 'supplier' ||
    invoice.invoiceType === 'purchase_invoice' ||
    invoice.invoiceType === 'purchase_order';
  const partyLabel = isSupplier ? 'Supplier' : 'Customer';

  // Header
  doc.fontSize(18).font('Helvetica-Bold').text(company.name || 'Billing Software', { align: 'left' });
  doc.fontSize(9).font('Helvetica');
  if (company.address || company.city) {
    doc.text([company.address, company.city].filter(Boolean).join(', '));
  }
  if (company.phone || company.email) {
    doc.text([company.phone ? `Tel: ${company.phone}` : '', company.email || ''].filter(Boolean).join(' | '));
  }
  if (company.gstNumber) {
    doc.text(`GSTIN: ${company.gstNumber}`);
  }

  doc.moveUp(2);
  doc.fontSize(16).font('Helvetica-Bold').text(meta.label, { align: 'right' });
  doc.fontSize(10).font('Helvetica').text(`#${invoice.invoiceNumber}`, { align: 'right' });
  doc.text(`Date: ${new Date(invoice.issueDate || invoice.createdAt).toLocaleDateString('en-IN')}`, { align: 'right' });
  if (invoice.dueDate) {
    doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString('en-IN')}`, { align: 'right' });
  }
  doc.text(`Status: ${String(invoice.status || 'paid').toUpperCase()}`, { align: 'right' });
  doc.moveDown(1.2);

  // Divider
  doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor('#CBD5E1').stroke();
  doc.moveDown(0.7);

  // Party Details
  doc.fontSize(10).font('Helvetica-Bold').text(`${partyLabel} Details:`);
  doc.font('Helvetica').fontSize(9.5);
  doc.text(invoice.customerName || 'Walk-in');
  if (invoice.customerAddress) doc.text(invoice.customerAddress);
  if (invoice.customerPhone || invoice.customerEmail) {
    doc.text([invoice.customerPhone, invoice.customerEmail].filter(Boolean).join(' | '));
  }
  if (invoice.customerGstin) doc.text(`GSTIN: ${invoice.customerGstin}`);
  if (invoice.placeOfSupply) doc.text(`Place of Supply: ${invoice.placeOfSupply}`);
  if (invoice.referenceNumber) doc.text(`Reference #: ${invoice.referenceNumber}`);
  if (invoice.reason) doc.text(`Reason: ${invoice.reason}`);
  doc.moveDown(1);

  // Items Header
  const startY = doc.y;
  doc.font('Helvetica-Bold').fontSize(9);
  doc.text('Item', 40, startY, { width: 170 });
  doc.text('HSN/SAC', 215, startY, { width: 60 });
  doc.text('Qty', 280, startY, { width: 45, align: 'right' });
  doc.text('Rate', 330, startY, { width: 60, align: 'right' });
  doc.text('GST', 395, startY, { width: 65, align: 'right' });
  doc.text('Total', 465, startY, { width: 90, align: 'right' });
  doc.moveDown(0.4);
  doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor('#94A3B8').stroke();
  doc.moveDown(0.4);

  doc.font('Helvetica').fontSize(9);
  (invoice.items || []).forEach((item) => {
    const y = doc.y;
    const itemTax = Number(item.tax || 0);
    doc.text(item.name || 'Item', 40, y, { width: 170 });
    doc.text(item.hsnSac || '-', 215, y, { width: 60 });
    doc.text(`${item.quantity} ${item.unit || ''}`.trim(), 280, y, { width: 45, align: 'right' });
    doc.text(Number(item.price || 0).toFixed(2), 330, y, { width: 60, align: 'right' });
    doc.text(!meta.allowGst ? '0.00' : itemTax.toFixed(2), 395, y, { width: 65, align: 'right' });
    doc.text(Number(item.total || 0).toFixed(2), 465, y, { width: 90, align: 'right' });
    doc.moveDown(0.6);
  });

  doc.moveDown(0.4);
  doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor('#CBD5E1').stroke();
  doc.moveDown(0.8);

  // Totals
  const rightColX = 360;
  doc.fontSize(9.5).font('Helvetica');
  doc.text(`Subtotal: Rs. ${Number(invoice.subtotal || 0).toFixed(2)}`, rightColX, doc.y, { width: 195, align: 'right' });
  if (Number(invoice.discount || 0) > 0) {
    doc.text(`Discount: -Rs. ${Number(invoice.discount).toFixed(2)}`, rightColX, doc.y, { width: 195, align: 'right' });
  }
  if (meta.allowGst) {
    if (Number(invoice.cgstTotal || 0) > 0) {
      doc.text(`CGST: Rs. ${Number(invoice.cgstTotal).toFixed(2)}`, rightColX, doc.y, { width: 195, align: 'right' });
    }
    if (Number(invoice.sgstTotal || 0) > 0) {
      doc.text(`SGST: Rs. ${Number(invoice.sgstTotal).toFixed(2)}`, rightColX, doc.y, { width: 195, align: 'right' });
    }
    if (Number(invoice.igstTotal || 0) > 0) {
      doc.text(`IGST: Rs. ${Number(invoice.igstTotal).toFixed(2)}`, rightColX, doc.y, { width: 195, align: 'right' });
    }
    if (!invoice.cgstTotal && !invoice.sgstTotal && !invoice.igstTotal && Number(invoice.tax || 0) > 0) {
      doc.text(`Tax: Rs. ${Number(invoice.tax).toFixed(2)}`, rightColX, doc.y, { width: 195, align: 'right' });
    }
  }
  doc.moveDown(0.3);
  doc.fontSize(12).font('Helvetica-Bold').text(`Grand Total: Rs. ${Number(invoice.total || 0).toFixed(2)}`, rightColX, doc.y, { width: 195, align: 'right' });

  if (invoice.notes || invoice.terms) {
    doc.moveDown(1.5);
    doc.fontSize(9).font('Helvetica');
    if (invoice.notes) doc.text(`Notes: ${invoice.notes}`, 40);
    if (invoice.terms) doc.text(`Terms: ${invoice.terms}`, 40);
  }

  doc.end();

  return new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(buffers)));
  });
};

const resolveNotificationRecipient = (method, providedTo, invoice) => {
  const normalizedProvidedTo = providedTo?.toString().trim();
  if (normalizedProvidedTo) return normalizedProvidedTo;

  if (method === 'sms' || method === 'whatsapp') {
    return invoice?.customerPhone?.toString().trim() || '';
  }

  return '';
};

// sendEmailNotification removed with email feature deprecation

const sendSMSNotification = async (to, text) => {
  if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
    return {
      success: false,
      message: 'SMS provider is not configured. Set Twilio credentials in the backend environment.',
    };
  }

  try {
    await twilioClient.messages.create({
      body: text,
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
    });
    return { success: true, message: 'Sent' };
  } catch (error) {
    return { success: false, message: error.message || 'Failed to send SMS notification' };
  }
};

const sendWhatsAppNotification = async (to, text) => {
  if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
    return {
      success: false,
      message: 'WhatsApp provider is not configured. Set Twilio credentials in the backend environment.',
    };
  }

  try {
    await twilioClient.messages.create({
      body: text,
      from: `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`,
      to: `whatsapp:${to.replace(/[^0-9]/g, '')}`,
    });
    return { success: true, message: 'Sent' };
  } catch (error) {
    return { success: false, message: error.message || 'Failed to send WhatsApp notification' };
  }
};

const generateWhatsAppLink = (to, text) => {
  const phone = to.replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${phone}?text=${encoded}`;
};

router.get('/shop/:shopId', protect, shopAccess, async (req, res) => {
  try {
    const query = { shopId: req.params.shopId };
    if (req.query.type && req.query.type !== 'all') {
      if (req.query.type === 'sales_invoice') {
        query.$or = [{ invoiceType: 'sales_invoice' }, { invoiceType: { $exists: false } }];
      } else {
        query.invoiceType = req.query.type;
      }
    }
    const invoices = await Invoice.find(query)
      .sort({ createdAt: -1 })
      .limit(500);
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (!checkShopForUser(req.user, invoice.shopId)) return res.status(403).json({ message: 'No access to this invoice' });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Invoice creation is available without plan-based restrictions.
router.post('/', protect, async (req, res) => {
  try {
    const shopId = req.body.shopId || req.user.shopId;
    if (!shopId) return res.status(400).json({ message: 'Shop ID required' });
    if (!checkShopForUser(req.user, shopId)) return res.status(403).json({ message: 'No access to this shop' });

    const invoiceType = BILL_TYPE_CONFIG[req.body.invoiceType] ? req.body.invoiceType : 'sales_invoice';
    const meta = getBillTypeMeta(invoiceType);
    const typeFilter = invoiceType === 'sales_invoice'
      ? { shopId, $or: [{ invoiceType: 'sales_invoice' }, { invoiceType: { $exists: false } }] }
      : { shopId, invoiceType };
    const count = await Invoice.countDocuments(typeFilter);

    const isTaxExempt = !meta.allowGst;
    const payload = {
      ...req.body,
      shopId,
      invoiceType,
      gstType: isTaxExempt ? 'none' : (req.body.gstType || 'intra'),
      tax: isTaxExempt ? 0 : Number(req.body.tax || 0),
      cgstTotal: isTaxExempt ? 0 : Number(req.body.cgstTotal || 0),
      sgstTotal: isTaxExempt ? 0 : Number(req.body.sgstTotal || 0),
      igstTotal: isTaxExempt ? 0 : Number(req.body.igstTotal || 0),
      invoiceNumber: req.body.invoiceNumber || `${meta.prefix}-${String(count + 1).padStart(5, '0')}`,
      paidAt: req.body.status === 'paid' ? (req.body.paidAt || new Date()) : req.body.paidAt,
      createdBy: req.user._id,
    };

    const invoice = await Invoice.create(payload);
    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/send', protect, async (req, res) => {
  try {
    const { method, to, message } = req.body;
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (!checkShopForUser(req.user, invoice.shopId)) return res.status(403).json({ message: 'No access to this invoice' });

    const shop = await Shop.findById(invoice.shopId);
    const text = message || `Invoice ${invoice.invoiceNumber} for ₹${invoice.total.toFixed(2)}.`;
    const pdfBuffer = await createInvoicePDFBuffer(invoice, shop);
    const response = { message: 'Notification processed' };

    const smsRecipient = resolveNotificationRecipient('sms', to, invoice);
    const whatsappRecipient = resolveNotificationRecipient('whatsapp', to, invoice);

    if (method === 'sms' || method === 'all') {
      if (!smsRecipient) return res.status(400).json({ message: 'Phone number required for SMS notifications' });
      const smsResult = await sendSMSNotification(smsRecipient, `${text} Total: ₹${invoice.total.toFixed(2)}.`);
      response.sms = smsResult.success ? 'Sent' : smsResult.message;
      if (!smsResult.success) response.smsError = smsResult.message;
    }

    if (method === 'whatsapp' || method === 'all') {
      if (!whatsappRecipient) return res.status(400).json({ message: 'Phone number required for WhatsApp notifications' });
      const whatsappText = `${text} Total: ₹${invoice.total.toFixed(2)}.`;
      const whatsappResult = await sendWhatsAppNotification(whatsappRecipient, whatsappText);
      response.whatsapp = whatsappResult.success ? 'Sent' : whatsappResult.message;
      if (!whatsappResult.success) response.whatsappError = whatsappResult.message;
      response.whatsappLink = generateWhatsAppLink(whatsappRecipient, whatsappText);
    }

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (!checkShopForUser(req.user, invoice.shopId)) return res.status(403).json({ message: 'No access to this invoice' });
    const updated = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/pdf', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (!checkShopForUser(req.user, invoice.shopId)) return res.status(403).json({ message: 'No access to this invoice' });

    const shop = await Shop.findById(invoice.shopId);
    const pdfBuffer = await createInvoicePDFBuffer(invoice, shop);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
module.exports.sendSMSNotification = sendSMSNotification;
module.exports.sendWhatsAppNotification = sendWhatsAppNotification;
module.exports.generateWhatsAppLink = generateWhatsAppLink;
module.exports.resolveNotificationRecipient = resolveNotificationRecipient;
