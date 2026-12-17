import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  ListSubheader,
  Menu,
  MenuItem,
  Paper,
  Select,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Add,
  Download,
  Edit,
  Print,
  Search,
  Send,
  Visibility,
  WhatsApp,
  Transform,
} from '@mui/icons-material';
import Layout from '../components/Layout';
import BillBuilderDialog from '../components/BillBuilderDialog';
import BillPreviewSheet from '../components/BillPreviewSheet';
import { useAuth } from '../context/AuthContext';
import {
  customersAPI,
  invoicesAPI,
  productsAPI,
  suppliersAPI,
} from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import {
  BILL_CATEGORIES,
  BILL_TYPES,
  PAYMENT_STATUSES,
  buildWhatsAppShareUrl,
  exportBillElementToPDF,
  getBillTypeMeta,
  printBillDirect,
  printBillElement,
} from '../utils/billTemplates';

const Invoices = ({ toggleTheme, darkMode }) => {
  const { user, shop } = useAuth();
  const shopId = user?.shopId;

  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [activeType, setActiveType] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAllTypes, setShowAllTypes] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Create/Edit Dialog
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingBill, setEditingBill] = useState(null);
  const [createType, setCreateType] = useState('sales_invoice');
  const [createMenuAnchor, setCreateMenuAnchor] = useState(null);

  // Preview Dialog
  const [previewBill, setPreviewBill] = useState(null);
  const previewSheetRef = useRef(null);

  // Row Print Menu
  const [printMenuAnchor, setPrintMenuAnchor] = useState(null);
  const [printTargetBill, setPrintTargetBill] = useState(null);

  // Send Notification Dialog
  const [sendOpen, setSendOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [sendMethod, setSendMethod] = useState('whatsapp');
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [sendResult, setSendResult] = useState(null);
  const [sendError, setSendError] = useState('');

  const loadData = useCallback(async () => {
    if (!shopId) return;
    try {
      const [invRes, prodRes, custRes, supRes] = await Promise.all([
        invoicesAPI.getByShop(shopId),
        productsAPI.getByShop(shopId).catch(() => ({ data: [] })),
        customersAPI.getByShop(shopId).catch(() => ({ data: [] })),
        suppliersAPI.getByShop(shopId).catch(() => ({ data: [] })),
      ]);
      setInvoices(Array.isArray(invRes.data) ? invRes.data : []);
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      setCustomers(Array.isArray(custRes.data) ? custRes.data : []);
      setSuppliers(Array.isArray(supRes.data) ? supRes.data : []);
    } catch {
      // keep previous state on transient errors
    }
  }, [shopId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const statusColorMap = useMemo(
    () =>
      PAYMENT_STATUSES.reduce((acc, s) => {
        acc[s.value] = s.color;
        return acc;
      }, {}),
    []
  );

  const typeCounts = useMemo(() => {
    const counts = { all: invoices.length };
    BILL_TYPES.forEach((bt) => {
      counts[bt.key] = 0;
    });
    invoices.forEach((inv) => {
      const t = inv.invoiceType || 'sales_invoice';
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  }, [invoices]);

  const visibleQuickTypes = useMemo(() => {
    if (categoryFilter !== 'all') {
      return BILL_TYPES.filter((bt) => bt.category === categoryFilter);
    }
    return showAllTypes ? BILL_TYPES : BILL_TYPES.filter((bt) => bt.popular);
  }, [categoryFilter, showAllTypes]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const invType = inv.invoiceType || 'sales_invoice';
      if (categoryFilter !== 'all') {
        const meta = getBillTypeMeta(invType);
        if (meta.category !== categoryFilter) return false;
      }
      if (activeType !== 'all' && invType !== activeType) return false;
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      const query = search.trim().toLowerCase();
      if (!query) return true;
      return (
        inv.invoiceNumber?.toLowerCase().includes(query) ||
        inv.customerName?.toLowerCase().includes(query) ||
        inv.customerEmail?.toLowerCase().includes(query) ||
        inv.customerPhone?.toLowerCase().includes(query) ||
        getBillTypeMeta(invType).label.toLowerCase().includes(query)
      );
    });
  }, [invoices, activeType, categoryFilter, statusFilter, search]);

  const handleOpenCreate = (typeKey) => {
    setCreateMenuAnchor(null);
    setEditingBill(null);
    setCreateType(typeKey);
    setBuilderOpen(true);
  };

  const handleSaveBill = async (payload, existingId, andPrint = false) => {
    let saved;
    if (existingId) {
      const res = await invoicesAPI.update(existingId, payload);
      saved = res.data;
    } else {
      const res = await invoicesAPI.create({ ...payload, shopId });
      saved = res.data;
    }
    await loadData();
    if (andPrint && saved) {
      printBillDirect(saved, shop, 'auto');
    }
  };

  const handleStatusChange = async (invoiceId, newStatus) => {
    try {
      await invoicesAPI.update(invoiceId, {
        status: newStatus,
        ...(newStatus === 'paid' ? { paidAt: new Date() } : {}),
      });
      await loadData();
    } catch {
      // ignore
    }
  };

  const handleConvertToInvoice = async (sourceBill, targetType = 'tax_invoice') => {
    const { _id, createdAt, updatedAt, invoiceNumber, ...rest } = sourceBill;
    try {
      await invoicesAPI.create({
        ...rest,
        shopId,
        invoiceType: targetType,
        referenceNumber: invoiceNumber,
        status: 'unpaid',
        issueDate: new Date(),
      });
      setActiveType(targetType);
      await loadData();
    } catch {
      // ignore
    }
  };

  const handleWhatsAppShare = (inv) => {
    const url = buildWhatsAppShareUrl(inv, shop);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openSendDialog = (invoice) => {
    const meta = getBillTypeMeta(invoice.invoiceType);
    setSelectedInvoice(invoice);
    setSendMethod('whatsapp');
    setRecipient(invoice.customerPhone || invoice.customerEmail || '');
    setMessage(`${meta.label} ${invoice.invoiceNumber} for ₹${Number(invoice.total || 0).toFixed(2)}.`);
    setSendResult(null);
    setSendError('');
    setSendOpen(true);
  };

  const handleSend = async () => {
    if (!selectedInvoice) return;
    if (!recipient) {
      setSendError('Recipient is required');
      return;
    }
    try {
      setSendError('');
      const response = await invoicesAPI.sendNotification(selectedInvoice._id, {
        method: sendMethod,
        to: recipient,
        message,
      });
      setSendResult(response.data);
    } catch (error) {
      setSendResult(null);
      setSendError(error.response?.data?.message || 'Failed to send notification');
    }
  };

  return (
    <Layout title="Bills & Invoices" toggleTheme={toggleTheme} darkMode={darkMode}>
      {/* Top Action Bar */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: 1.5,
          mb: 2.5,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={800}>
            Bills &amp; Invoices
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create, customize, and print all 15 business &amp; GST bill types (A4, Thermal 80mm/58mm, PDF &amp; WhatsApp).
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={(e) => setCreateMenuAnchor(e.currentTarget)}
          >
            Create Bill / Invoice
          </Button>
          <Menu
            anchorEl={createMenuAnchor}
            open={Boolean(createMenuAnchor)}
            onClose={() => setCreateMenuAnchor(null)}
            PaperProps={{ sx: { maxHeight: 440, minWidth: 260 } }}
          >
            {BILL_CATEGORIES.map((cat) => [
              <ListSubheader key={`hdr-${cat.key}`} sx={{ fontWeight: 700, lineHeight: '30px' }}>
                {cat.label}
              </ListSubheader>,
              ...BILL_TYPES.filter((bt) => bt.category === cat.key).map((bt) => (
                <MenuItem key={bt.key} onClick={() => handleOpenCreate(bt.key)}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: bt.color,
                        flexShrink: 0,
                      }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontWeight={600}>
                        {bt.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {bt.prefix}-xxxxx
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
              )),
            ])}
          </Menu>
        </Box>
      </Box>

      {/* Category Filter + Quick Create Strip */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
          mb: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
          <Chip
            size="small"
            label="All Categories"
            color={categoryFilter === 'all' ? 'primary' : 'default'}
            variant={categoryFilter === 'all' ? 'filled' : 'outlined'}
            onClick={() => {
              setCategoryFilter('all');
              setActiveType('all');
            }}
          />
          {BILL_CATEGORIES.map((cat) => (
            <Chip
              key={cat.key}
              size="small"
              label={cat.label}
              color={categoryFilter === cat.key ? 'primary' : 'default'}
              variant={categoryFilter === cat.key ? 'filled' : 'outlined'}
              onClick={() => {
                setCategoryFilter(cat.key);
                setActiveType('all');
              }}
            />
          ))}
        </Box>
        {categoryFilter === 'all' && (
          <Button
            size="small"
            onClick={() => setShowAllTypes((v) => !v)}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {showAllTypes ? 'Show Popular (8)' : `Show All ${BILL_TYPES.length} Types`}
          </Button>
        )}
      </Box>

      {/* Quick Create Cards */}
      <Grid container spacing={1.25} sx={{ mb: 2.5 }}>
        {visibleQuickTypes.map((bt) => {
          const isSelected = activeType === bt.key;
          return (
            <Grid item xs={6} sm={4} md={3} lg={1.5} key={bt.key}>
              <Paper
                variant="outlined"
                onClick={() => setActiveType(isSelected ? 'all' : bt.key)}
                sx={{
                  p: 1.25,
                  cursor: 'pointer',
                  borderRadius: 2,
                  borderColor: isSelected ? bt.color : undefined,
                  borderWidth: isSelected ? 2 : 1,
                  transition: 'all 0.15s ease',
                  '&:hover': { borderColor: bt.color, transform: 'translateY(-1px)' },
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Chip
                    label={bt.prefix}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      backgroundColor: `${bt.color}22`,
                      color: bt.color,
                    }}
                  />
                  <Typography variant="caption" fontWeight={700}>
                    {typeCounts[bt.key] || 0}
                  </Typography>
                </Box>
                <Typography variant="body2" fontWeight={700} noWrap>
                  {bt.label}
                </Typography>
                <Button
                  size="small"
                  sx={{ mt: 0.5, p: 0, minWidth: 0, fontSize: '0.72rem', textTransform: 'none' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenCreate(bt.key);
                  }}
                >
                  + New
                </Button>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      {/* Filter Tabs */}
      <Paper sx={{ mb: 2, borderRadius: 2 }}>
        <Tabs
          value={activeType}
          onChange={(_, v) => setActiveType(v)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab value="all" label={`All (${typeCounts.all})`} />
          {BILL_TYPES.map((bt) => (
            <Tab
              key={bt.key}
              value={bt.key}
              label={`${bt.shortLabel} (${typeCounts[bt.key] || 0})`}
            />
          ))}
        </Tabs>
      </Paper>

      {/* Search & Status Filter */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 1.5,
          mb: 2,
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Search by number, customer/supplier, email, phone, or bill type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 170 } }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="all">All Statuses</MenuItem>
            {PAYMENT_STATUSES.map((st) => (
              <MenuItem key={st.value} value={st.value}>
                {st.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Invoices Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Doc #</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Customer / Supplier</TableCell>
              <TableCell align="right">Subtotal</TableCell>
              <TableCell align="right">GST / Tax</TableCell>
              <TableCell align="right">Grand Total</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredInvoices.map((inv) => {
              const meta = getBillTypeMeta(inv.invoiceType);
              const isConvertible =
                inv.invoiceType === 'estimate' ||
                inv.invoiceType === 'quotation' ||
                inv.invoiceType === 'proforma_invoice' ||
                inv.invoiceType === 'delivery_challan' ||
                inv.invoiceType === 'purchase_order';
              const convertTarget =
                inv.invoiceType === 'purchase_order' ? 'purchase_invoice' : 'tax_invoice';
              const convertLabel =
                inv.invoiceType === 'purchase_order'
                  ? 'Convert to Purchase Invoice'
                  : 'Convert to Tax Invoice';
              return (
                <TableRow key={inv._id} hover>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {inv.invoiceNumber}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={meta.label}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        backgroundColor: `${meta.color}1E`,
                        color: meta.color,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {inv.customerName || 'Walk-in'}
                    </Typography>
                    {inv.customerPhone && (
                      <Typography variant="caption" color="text.secondary">
                        {inv.customerPhone}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">{formatCurrency(inv.subtotal)}</TableCell>
                  <TableCell align="right">{formatCurrency(inv.tax)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    {formatCurrency(inv.total)}
                  </TableCell>
                  <TableCell>
                    <Select
                      size="small"
                      variant="standard"
                      disableUnderline
                      value={inv.status || 'paid'}
                      onChange={(e) => handleStatusChange(inv._id, e.target.value)}
                      renderValue={(val) => (
                        <Chip
                          label={val}
                          color={statusColorMap[val] || 'default'}
                          size="small"
                          sx={{ textTransform: 'capitalize', cursor: 'pointer' }}
                        />
                      )}
                    >
                      {PAYMENT_STATUSES.map((st) => (
                        <MenuItem key={st.value} value={st.value}>
                          {st.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {formatDate(inv.issueDate || inv.createdAt)}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Print (A4 / Thermal)">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={(e) => {
                          setPrintTargetBill(inv);
                          setPrintMenuAnchor(e.currentTarget);
                        }}
                      >
                        <Print fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="View / PDF">
                      <IconButton size="small" onClick={() => setPreviewBill(inv)}>
                        <Visibility fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditingBill(inv);
                          setBuilderOpen(true);
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Share on WhatsApp">
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => handleWhatsAppShare(inv)}
                      >
                        <WhatsApp fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Send SMS / WhatsApp">
                      <IconButton size="small" onClick={() => openSendDialog(inv)}>
                        <Send fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {isConvertible && (
                      <Tooltip title={convertLabel}>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleConvertToInvoice(inv, convertTarget)}
                        >
                          <Transform fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {!filteredInvoices.length && (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">
                    No bills or invoices found. Click &ldquo;Create Bill / Invoice&rdquo; to create one!
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create / Edit Bill Builder Dialog */}
      <BillBuilderDialog
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        onSave={handleSaveBill}
        initialBill={editingBill}
        defaultType={createType}
        shop={shop}
        products={products}
        customers={customers}
        suppliers={suppliers}
      />

      {/* Preview, Print & PDF Download Dialog */}
      <Dialog
        open={Boolean(previewBill)}
        onClose={() => setPreviewBill(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="h6" fontWeight={700}>
              {previewBill ? `${getBillTypeMeta(previewBill.invoiceType).label} — ${previewBill.invoiceNumber}` : ''}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                size="small"
                variant="contained"
                startIcon={<Print />}
                onClick={() => printBillElement(previewSheetRef.current, previewBill?.invoiceNumber, 'a4')}
              >
                Print A4
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Print />}
                onClick={() => printBillDirect(previewBill, shop, 'thermal80')}
              >
                Thermal 80mm
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Print />}
                onClick={() => printBillDirect(previewBill, shop, 'thermal58')}
              >
                Thermal 58mm
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<Download />}
                onClick={() =>
                  exportBillElementToPDF(
                    previewSheetRef.current,
                    `${previewBill?.invoiceNumber || 'invoice'}.pdf`
                  )
                }
              >
                Download PDF
              </Button>
              <Button
                size="small"
                variant="contained"
                color="success"
                startIcon={<WhatsApp />}
                onClick={() => previewBill && handleWhatsAppShare(previewBill)}
              >
                WhatsApp
              </Button>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ backgroundColor: '#f1f5f9' }}>
          <BillPreviewSheet ref={previewSheetRef} invoice={previewBill} shop={shop} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewBill(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Row Print Menu (A4 / Thermal 80mm / Thermal 58mm) */}
      <Menu
        anchorEl={printMenuAnchor}
        open={Boolean(printMenuAnchor)}
        onClose={() => setPrintMenuAnchor(null)}
      >
        <MenuItem
          onClick={() => {
            if (printTargetBill) printBillDirect(printTargetBill, shop, 'a4');
            setPrintMenuAnchor(null);
          }}
        >
          Print A4 (Standard Printer)
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (printTargetBill) printBillDirect(printTargetBill, shop, 'thermal80');
            setPrintMenuAnchor(null);
          }}
        >
          Print Thermal (80mm Roll)
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (printTargetBill) printBillDirect(printTargetBill, shop, 'thermal58');
            setPrintMenuAnchor(null);
          }}
        >
          Print Thermal (58mm Roll)
        </MenuItem>
      </Menu>

      {/* Send Notification Dialog */}
      <Dialog open={sendOpen} onClose={() => setSendOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Send Bill / Invoice Notification</DialogTitle>
        <DialogContent>
          {sendError && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {sendError}
            </Alert>
          )}
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Method</InputLabel>
            <Select value={sendMethod} label="Method" onChange={(e) => setSendMethod(e.target.value)}>
              <MenuItem value="whatsapp">WhatsApp</MenuItem>
              <MenuItem value="sms">SMS</MenuItem>
              <MenuItem value="all">Both (SMS &amp; WhatsApp)</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            sx={{ mt: 2 }}
            label="Phone Number"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            helperText="Enter phone number with country code (e.g. +919876543210)"
          />
          <TextField
            fullWidth
            multiline
            rows={3}
            sx={{ mt: 2 }}
            label="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          {sendResult && (
            <Box sx={{ mt: 2, color: 'success.main' }}>
              <strong>Processed:</strong>
              {sendResult.sms && <Box>SMS: {sendResult.sms}</Box>}
              {sendResult.whatsapp && <Box>WhatsApp: {sendResult.whatsapp}</Box>}
              {sendResult.whatsappLink && (
                <Box sx={{ mt: 0.5 }}>
                  Direct WhatsApp Link:{' '}
                  <a href={sendResult.whatsappLink} target="_blank" rel="noreferrer">
                    Open WhatsApp
                  </a>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSendOpen(false)}>Close</Button>
          <Button variant="contained" onClick={handleSend}>
            Send
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Invoices;
