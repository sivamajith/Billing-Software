import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
  Alert,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Add,
  Delete,
  Image as ImageIcon,
  Preview,
  EditNote,
  Print,
  Save,
} from '@mui/icons-material';
import {
  BILL_CATEGORIES,
  BILL_TYPES,
  PAYMENT_STATUSES,
  TEMPLATE_STYLES,
  calculateInvoiceTotals,
  getBillTypeMeta,
} from '../utils/billTemplates';
import BillPreviewSheet from './BillPreviewSheet';

const ACCENT_PRESETS = ['#1472FF', '#0D9488', '#7C3AED', '#D97706', '#059669', '#DC2626', '#0F172A'];

const emptyItem = (defaultTax = 18) => ({
  productId: '',
  name: '',
  hsnSac: '',
  unit: 'pcs',
  quantity: 1,
  price: 0,
  discount: 0,
  taxRate: defaultTax,
});

const BillBuilderDialog = ({
  open,
  onClose,
  onSave,
  initialBill = null,
  defaultType = 'sales_invoice',
  shop,
  products = [],
  customers = [],
  suppliers = [],
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tab, setTab] = useState(0); // 0 = Editor, 1 = Live Preview
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const previewRef = useRef(null);

  const [invoiceType, setInvoiceType] = useState(defaultType);
  const [partyType, setPartyType] = useState('customer');
  const [selectedPartyId, setSelectedPartyId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [placeOfSupply, setPlaceOfSupply] = useState('');

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('paid');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paidAmount, setPaidAmount] = useState(0);
  const [gstType, setGstType] = useState('intra');
  const [overallDiscount, setOverallDiscount] = useState(0);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('');

  const [templateStyle, setTemplateStyle] = useState('modern');
  const [accentColor, setAccentColor] = useState('#1472FF');
  const [companySnapshot, setCompanySnapshot] = useState({
    name: '',
    address: '',
    city: '',
    phone: '',
    email: '',
    gstNumber: '',
    logo: '',
  });

  const [items, setItems] = useState([emptyItem(18)]);

  const typeMeta = getBillTypeMeta(invoiceType);

  useEffect(() => {
    if (!open) return;
    setError('');
    setTab(0);

    const savedLogo = localStorage.getItem('billing_company_logo') || '';
    const defaultCompany = {
      name: shop?.name || 'Billing Pro',
      address: shop?.address || '',
      city: shop?.city || '',
      phone: shop?.phone || '',
      email: shop?.email || '',
      gstNumber: shop?.gstNumber || '',
      logo: shop?.logo || savedLogo || '',
    };

    if (initialBill) {
      const meta = getBillTypeMeta(initialBill.invoiceType || 'sales_invoice');
      setInvoiceType(initialBill.invoiceType || 'sales_invoice');
      setPartyType(initialBill.partyType || meta.partyType);
      setSelectedPartyId(initialBill.customerId || initialBill.supplierId || '');
      setCustomerName(initialBill.customerName || '');
      setCustomerPhone(initialBill.customerPhone || '');
      setCustomerEmail(initialBill.customerEmail || '');
      setCustomerAddress(initialBill.customerAddress || '');
      setCustomerGstin(initialBill.customerGstin || '');
      setPlaceOfSupply(initialBill.placeOfSupply || '');
      setInvoiceNumber(initialBill.invoiceNumber || '');
      setIssueDate(
        initialBill.issueDate
          ? new Date(initialBill.issueDate).toISOString().slice(0, 10)
          : new Date(initialBill.createdAt || Date.now()).toISOString().slice(0, 10)
      );
      setDueDate(initialBill.dueDate ? new Date(initialBill.dueDate).toISOString().slice(0, 10) : '');
      setStatus(initialBill.status || meta.defaultStatus);
      setPaymentMethod(initialBill.paymentMethod || 'cash');
      setPaidAmount(initialBill.paidAmount || 0);
      setGstType(initialBill.gstType || (meta.allowGst ? 'intra' : 'none'));
      setOverallDiscount(0);
      setReferenceNumber(initialBill.referenceNumber || '');
      setReason(initialBill.reason || '');
      setNotes(initialBill.notes || '');
      setTerms(initialBill.terms || meta.defaultTerms);
      setTemplateStyle(initialBill.templateStyle || 'modern');
      setAccentColor(initialBill.accentColor || meta.color);
      setCompanySnapshot(initialBill.companySnapshot?.name ? initialBill.companySnapshot : defaultCompany);
      setItems(
        (initialBill.items && initialBill.items.length > 0)
          ? initialBill.items.map((it) => ({
              productId: it.productId || '',
              name: it.name || '',
              hsnSac: it.hsnSac || '',
              unit: it.unit || 'pcs',
              quantity: it.quantity || 1,
              price: it.price || 0,
              discount: it.discount || 0,
              taxRate: it.taxRate ?? (it.tax && it.price ? Math.round((it.tax / (it.price * it.quantity)) * 100) : 0),
            }))
          : [emptyItem(meta.allowGst ? (shop?.taxRate ?? 18) : 0)]
      );
    } else {
      const meta = getBillTypeMeta(defaultType);
      setInvoiceType(meta.key);
      setPartyType(meta.partyType);
      setSelectedPartyId('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setCustomerAddress('');
      setCustomerGstin('');
      setPlaceOfSupply(shop?.state || '');
      setInvoiceNumber('');
      setIssueDate(new Date().toISOString().slice(0, 10));
      setDueDate('');
      setStatus(meta.defaultStatus);
      setPaymentMethod('cash');
      setPaidAmount(0);
      setGstType(meta.allowGst ? 'intra' : 'none');
      setOverallDiscount(0);
      setReferenceNumber('');
      setReason('');
      setNotes('');
      setTerms(meta.defaultTerms);
      setTemplateStyle('modern');
      setAccentColor(meta.color);
      setCompanySnapshot(defaultCompany);
      setItems([emptyItem(meta.allowGst ? (shop?.taxRate ?? 18) : 0)]);
    }
  }, [open, initialBill, defaultType, shop]);

  const handleTypeChange = (newType) => {
    const meta = getBillTypeMeta(newType);
    setInvoiceType(newType);
    setPartyType(meta.partyType);
    setSelectedPartyId('');
    setStatus(meta.defaultStatus);
    setAccentColor(meta.color);
    setTerms(meta.defaultTerms);
    if (!meta.allowGst) {
      setGstType('none');
      setItems((prev) => prev.map((it) => ({ ...it, taxRate: 0 })));
    } else if (gstType === 'none') {
      setGstType('intra');
    }
  };

  const handlePartySelect = (id) => {
    setSelectedPartyId(id);
    const list = partyType === 'supplier' ? suppliers : customers;
    const found = list.find((p) => p._id === id);
    if (found) {
      setCustomerName(found.name || '');
      setCustomerPhone(found.phone || '');
      setCustomerEmail(found.email || '');
      setCustomerAddress(found.address || '');
    }
  };

  const handleProductSelect = (index, productId) => {
    const prod = products.find((p) => p._id === productId);
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== index) return it;
        if (!prod) return { ...it, productId: '' };
        return {
          ...it,
          productId: prod._id,
          name: prod.name,
          hsnSac: prod.sku || prod.barcode || it.hsnSac || '',
          unit: prod.unit || 'pcs',
          price: partyType === 'supplier' && prod.costPrice > 0 ? prod.costPrice : prod.price,
          taxRate: typeMeta.allowGst ? (prod.taxRate ?? shop?.taxRate ?? 18) : 0,
        };
      })
    );
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, [field]: value } : it))
    );
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setCompanySnapshot((prev) => ({ ...prev, logo: dataUrl }));
      try {
        localStorage.setItem('billing_company_logo', dataUrl);
      } catch {
        // Ignore storage quota errors
      }
    };
    reader.readAsDataURL(file);
  };

  const totals = useMemo(
    () =>
      calculateInvoiceTotals(items, {
        invoiceType,
        gstType,
        overallDiscount,
      }),
    [items, invoiceType, gstType, overallDiscount]
  );

  const previewInvoice = {
    ...initialBill,
    invoiceType,
    invoiceNumber: invoiceNumber || `${typeMeta.prefix}-AUTO`,
    partyType,
    customerName: customerName || (partyType === 'supplier' ? 'Supplier' : 'Walk-in Customer'),
    customerPhone,
    customerEmail,
    customerAddress,
    customerGstin,
    placeOfSupply,
    gstType: typeMeta.allowGst ? gstType : 'none',
    items: totals.items,
    subtotal: totals.subtotal,
    discount: totals.discount,
    cgstTotal: totals.cgstTotal,
    sgstTotal: totals.sgstTotal,
    igstTotal: totals.igstTotal,
    tax: totals.tax,
    total: totals.total,
    paidAmount: status === 'paid' ? totals.total : Number(paidAmount || 0),
    paymentMethod,
    status,
    issueDate,
    dueDate: dueDate || undefined,
    referenceNumber,
    reason,
    notes,
    terms,
    templateStyle,
    accentColor,
    companySnapshot,
  };

  const handleSubmit = async (andPrint = false) => {
    setError('');
    if (!customerName.trim()) {
      setError(`${partyType === 'supplier' ? 'Supplier' : 'Customer'} name is required.`);
      return;
    }
    const validItems = totals.items.filter((it) => it.name && it.name.trim());
    if (validItems.length === 0) {
      setError('Please add at least one product or service item.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        invoiceType,
        ...(invoiceNumber.trim() ? { invoiceNumber: invoiceNumber.trim() } : {}),
        partyType,
        ...(partyType === 'customer' && selectedPartyId ? { customerId: selectedPartyId } : {}),
        ...(partyType === 'supplier' && selectedPartyId ? { supplierId: selectedPartyId } : {}),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        customerAddress: customerAddress.trim(),
        customerGstin: customerGstin.trim(),
        placeOfSupply: placeOfSupply.trim(),
        gstType: typeMeta.allowGst ? gstType : 'none',
        items: validItems.map((it) => ({
          ...(it.productId ? { productId: it.productId } : {}),
          name: it.name.trim(),
          hsnSac: it.hsnSac || '',
          unit: it.unit || 'pcs',
          quantity: it.quantity,
          price: it.price,
          discount: it.discount,
          taxRate: it.taxRate,
          tax: it.tax,
          cgst: it.cgst,
          sgst: it.sgst,
          igst: it.igst,
          total: it.total,
        })),
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        cgstTotal: totals.cgstTotal,
        sgstTotal: totals.sgstTotal,
        igstTotal: totals.igstTotal,
        total: totals.total,
        paidAmount: status === 'paid' ? totals.total : Number(paidAmount || 0),
        paymentMethod,
        status,
        issueDate: issueDate ? new Date(issueDate) : new Date(),
        ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
        referenceNumber,
        reason,
        notes,
        terms,
        templateStyle,
        accentColor,
        companySnapshot,
      };
      await onSave(payload, initialBill?._id, andPrint);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save document.');
    } finally {
      setSaving(false);
    }
  };

  const partyList = partyType === 'supplier' ? suppliers : customers;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth fullScreen={isMobile}>
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Box>
            <Typography variant="h6" fontWeight={700}>
              {initialBill ? `Edit ${typeMeta.label}` : `Create ${typeMeta.label}`}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {typeMeta.description}
            </Typography>
          </Box>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            size="small"
          >
            <Tab icon={<EditNote fontSize="small" />} iconPosition="start" label="Editor" />
            <Tab icon={<Preview fontSize="small" />} iconPosition="start" label="Live Preview" />
          </Tabs>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {tab === 1 ? (
          <Box sx={{ py: 1 }}>
            <BillPreviewSheet ref={previewRef} invoice={previewInvoice} shop={shop} />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* 1. Bill Type Selector */}
            <Box>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                1. Document Type
              </Typography>
              <Grid container spacing={1.25}>
                {BILL_CATEGORIES.map((cat) => {
                  const catTypes = BILL_TYPES.filter((bt) => bt.category === cat.key);
                  return (
                    <Grid item xs={12} md={6} key={cat.key}>
                      <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2, height: '100%' }}>
                        <Typography
                          variant="caption"
                          fontWeight={700}
                          color="text.secondary"
                          sx={{ display: 'block', mb: 0.75, textTransform: 'uppercase', letterSpacing: 0.4 }}
                        >
                          {cat.label}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                          {catTypes.map((bt) => {
                            const active = invoiceType === bt.key;
                            return (
                              <Chip
                                key={bt.key}
                                size="small"
                                label={bt.label}
                                onClick={() => handleTypeChange(bt.key)}
                                color={active ? 'primary' : 'default'}
                                variant={active ? 'filled' : 'outlined'}
                                sx={{
                                  fontWeight: active ? 700 : 500,
                                  borderColor: active ? bt.color : undefined,
                                  backgroundColor: active ? bt.color : undefined,
                                }}
                              />
                            );
                          })}
                        </Box>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>

            {/* 2. Template & Company Details */}
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                2. Template Customization & Business Details
              </Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Template Style</InputLabel>
                    <Select
                      value={templateStyle}
                      label="Template Style"
                      onChange={(e) => setTemplateStyle(e.target.value)}
                    >
                      {TEMPLATE_STYLES.map((ts) => (
                        <MenuItem key={ts.key} value={ts.key}>
                          {ts.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={5} md={5}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="caption" color="text.secondary">
                      Accent:
                    </Typography>
                    {ACCENT_PRESETS.map((col) => (
                      <Box
                        key={col}
                        onClick={() => setAccentColor(col)}
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          backgroundColor: col,
                          cursor: 'pointer',
                          border: accentColor === col ? '3px solid #fff' : '1px solid rgba(0,0,0,0.2)',
                          boxShadow: accentColor === col ? `0 0 0 2px ${col}` : 'none',
                        }}
                      />
                    ))}
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3} md={4} sx={{ display: 'flex', justifyContent: { sm: 'flex-end' }, gap: 1 }}>
                  <Button
                    component="label"
                    size="small"
                    variant="outlined"
                    startIcon={<ImageIcon />}
                  >
                    {companySnapshot.logo ? 'Change Logo' : 'Upload Logo'}
                    <input type="file" hidden accept="image/*" onChange={handleLogoUpload} />
                  </Button>
                  {companySnapshot.logo && (
                    <Button
                      size="small"
                      color="error"
                      onClick={() => setCompanySnapshot((p) => ({ ...p, logo: '' }))}
                    >
                      Remove
                    </Button>
                  )}
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Business Name"
                    value={companySnapshot.name}
                    onChange={(e) => setCompanySnapshot((p) => ({ ...p, name: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Business GSTIN"
                    value={companySnapshot.gstNumber}
                    onChange={(e) => setCompanySnapshot((p) => ({ ...p, gstNumber: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Business Phone"
                    value={companySnapshot.phone}
                    onChange={(e) => setCompanySnapshot((p) => ({ ...p, phone: e.target.value }))}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* 3. Invoice Meta & Party Details */}
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: '100%' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      3. {partyType === 'supplier' ? 'Supplier' : 'Customer'} Details
                    </Typography>
                    {(invoiceType === 'debit_note' || invoiceType === 'payment_receipt') && (
                      <FormControl size="small" sx={{ minWidth: 120 }}>
                        <Select
                          value={partyType}
                          onChange={(e) => {
                            setPartyType(e.target.value);
                            setSelectedPartyId('');
                          }}
                        >
                          <MenuItem value="supplier">Supplier</MenuItem>
                          <MenuItem value="customer">Customer</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  </Box>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Select Existing {partyType === 'supplier' ? 'Supplier' : 'Customer'}</InputLabel>
                        <Select
                          value={selectedPartyId}
                          label={`Select Existing ${partyType === 'supplier' ? 'Supplier' : 'Customer'}`}
                          onChange={(e) => handlePartySelect(e.target.value)}
                        >
                          <MenuItem value="">-- Manual Entry --</MenuItem>
                          {partyList.map((p) => (
                            <MenuItem key={p._id} value={p._id}>
                              {p.name} {p.phone ? `(${p.phone})` : ''}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Name *"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Phone (for WhatsApp)"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Party GSTIN"
                        value={customerGstin}
                        onChange={(e) => setCustomerGstin(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Address"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Place of Supply"
                        value={placeOfSupply}
                        onChange={(e) => setPlaceOfSupply(e.target.value)}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: '100%' }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    4. Document & Payment Info
                  </Typography>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Invoice / Doc Number"
                        placeholder={`Auto (${typeMeta.prefix}-00001)`}
                        value={invoiceNumber}
                        onChange={(e) => setInvoiceNumber(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth size="small" disabled={!typeMeta.allowGst}>
                        <InputLabel>GST Mode</InputLabel>
                        <Select
                          value={typeMeta.allowGst ? gstType : 'none'}
                          label="GST Mode"
                          onChange={(e) => setGstType(e.target.value)}
                        >
                          <MenuItem value="intra">Intra-State (CGST + SGST)</MenuItem>
                          <MenuItem value="inter">Inter-State (IGST)</MenuItem>
                          <MenuItem value="none">No GST / Exempt</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        type="date"
                        label="Issue Date"
                        InputLabelProps={{ shrink: true }}
                        value={issueDate}
                        onChange={(e) => setIssueDate(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        type="date"
                        label={invoiceType === 'quotation' ? 'Valid Until' : 'Due Date'}
                        InputLabelProps={{ shrink: true }}
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Payment Status</InputLabel>
                        <Select
                          value={status}
                          label="Payment Status"
                          onChange={(e) => setStatus(e.target.value)}
                        >
                          {PAYMENT_STATUSES.map((st) => (
                            <MenuItem key={st.value} value={st.value}>
                              {st.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Payment Method</InputLabel>
                        <Select
                          value={paymentMethod}
                          label="Payment Method"
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                          <MenuItem value="cash">Cash</MenuItem>
                          <MenuItem value="upi">UPI</MenuItem>
                          <MenuItem value="card">Card</MenuItem>
                          <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                          <MenuItem value="credit">Credit</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    {status === 'partial' && (
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label="Paid Amount (₹)"
                          value={paidAmount}
                          onChange={(e) => setPaidAmount(e.target.value)}
                        />
                      </Grid>
                    )}
                    {(invoiceType === 'credit_note' ||
                      invoiceType === 'debit_note' ||
                      invoiceType === 'delivery_challan' ||
                      invoiceType === 'payment_receipt' ||
                      invoiceType === 'export_invoice') && (
                      <>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label={
                              invoiceType === 'delivery_challan'
                                ? 'Vehicle / LR / Ref #'
                                : invoiceType === 'export_invoice'
                                  ? 'LUT / Shipping Bill #'
                                  : 'Ref Invoice / PO #'
                            }
                            value={referenceNumber}
                            onChange={(e) => setReferenceNumber(e.target.value)}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label={
                              invoiceType === 'delivery_challan'
                                ? 'Transport / Dispatch Note'
                                : invoiceType === 'export_invoice'
                                  ? 'Port / Country of Destination'
                                  : 'Reason / Purpose'
                            }
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                          />
                        </Grid>
                      </>
                    )}
                  </Grid>
                </Paper>
              </Grid>
            </Grid>

            {/* 5. Line Items */}
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Typography variant="subtitle2" fontWeight={700}>
                  5. Products / Services
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={() =>
                    setItems((prev) => [...prev, emptyItem(typeMeta.allowGst ? (shop?.taxRate ?? 18) : 0)])
                  }
                >
                  Add Item
                </Button>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {items.map((item, idx) => (
                  <Grid container spacing={1} key={idx} alignItems="center">
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Pick Product (Optional)</InputLabel>
                        <Select
                          value={item.productId}
                          label="Pick Product (Optional)"
                          onChange={(e) => handleProductSelect(idx, e.target.value)}
                        >
                          <MenuItem value="">-- Custom Item --</MenuItem>
                          {products.map((p) => (
                            <MenuItem key={p._id} value={p._id}>
                              {p.name} (₹{p.price})
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2.5}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Item Name *"
                        value={item.name}
                        onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={3} md={1.25}>
                      <TextField
                        fullWidth
                        size="small"
                        label="HSN/SAC"
                        value={item.hsnSac}
                        onChange={(e) => handleItemChange(idx, 'hsnSac', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={3} md={1}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Qty"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4} md={1.25}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Rate (₹)"
                        value={item.price}
                        onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4} md={1}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Disc (₹)"
                        value={item.discount}
                        onChange={(e) => handleItemChange(idx, 'discount', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4} md={1}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="GST %"
                        disabled={!typeMeta.allowGst || gstType === 'none'}
                        value={item.taxRate}
                        onChange={(e) => handleItemChange(idx, 'taxRate', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={12} md={1} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="body2" fontWeight={700}>
                        ₹{(totals.items[idx]?.total || 0).toFixed(2)}
                      </Typography>
                      {items.length > 1 && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      )}
                    </Grid>
                  </Grid>
                ))}
              </Box>
            </Paper>

            {/* 6. Notes, Terms & Summary */}
            <Grid container spacing={2}>
              <Grid item xs={12} md={7}>
                <Grid container spacing={1.5}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Notes"
                      multiline
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Terms & Conditions"
                      multiline
                      rows={2}
                      value={terms}
                      onChange={(e) => setTerms(e.target.value)}
                    />
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} md={5}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                    <Typography variant="body2" fontWeight={600}>₹{totals.subtotal.toFixed(2)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">Extra Discount (₹)</Typography>
                    <TextField
                      size="small"
                      type="number"
                      sx={{ width: 110 }}
                      value={overallDiscount}
                      onChange={(e) => setOverallDiscount(e.target.value)}
                    />
                  </Box>
                  {totals.cgstTotal > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">CGST</Typography>
                      <Typography variant="body2">₹{totals.cgstTotal.toFixed(2)}</Typography>
                    </Box>
                  )}
                  {totals.sgstTotal > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">SGST</Typography>
                      <Typography variant="body2">₹{totals.sgstTotal.toFixed(2)}</Typography>
                    </Box>
                  )}
                  {totals.igstTotal > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">IGST</Typography>
                      <Typography variant="body2">₹{totals.igstTotal.toFixed(2)}</Typography>
                    </Box>
                  )}
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h6" fontWeight={800}>Grand Total</Typography>
                    <Typography variant="h6" fontWeight={800} color="primary">
                      ₹{totals.total.toFixed(2)}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1, flexWrap: 'wrap' }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="outlined"
          startIcon={<Save />}
          disabled={saving}
          onClick={() => handleSubmit(false)}
        >
          {saving ? 'Saving...' : initialBill ? 'Update Document' : `Save ${typeMeta.shortLabel}`}
        </Button>
        <Button
          variant="contained"
          startIcon={<Print />}
          disabled={saving}
          onClick={() => handleSubmit(true)}
        >
          {saving ? 'Saving...' : 'Save & Print'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BillBuilderDialog;
