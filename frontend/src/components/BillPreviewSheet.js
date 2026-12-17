import React, { forwardRef } from 'react';
import { getBillTypeMeta } from '../utils/billTemplates';

const formatMoney = (val) => `₹${Number(val || 0).toLocaleString('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})}`;

const BillPreviewSheet = forwardRef(({ invoice, shop }, ref) => {
  if (!invoice) return null;

  const meta = getBillTypeMeta(invoice.invoiceType);
  const templateStyle = invoice.templateStyle || 'modern';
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
  const partyLabel = isSupplier ? 'Supplier Details' : 'Bill To';
  const isTaxExempt = !meta.allowGst;
  const isThermal = templateStyle === 'thermal';
  const isClassic = templateStyle === 'classic';
  const isMinimal = templateStyle === 'minimal';

  if (isThermal) {
    return (
      <div
        ref={ref}
        style={{
          width: '320px',
          margin: '0 auto',
          padding: '16px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontFamily: "'Courier New', monospace",
          fontSize: '12px',
          border: '1px dashed #cbd5e1',
        }}
      >
        <div style={{ textAlign: 'center', borderBottom: '1px dashed #64748b', paddingBottom: '10px', marginBottom: '10px' }}>
          {company.logo && (
            <img
              src={company.logo}
              alt="Logo"
              style={{ maxHeight: '42px', maxWidth: '120px', objectFit: 'contain', marginBottom: '6px' }}
            />
          )}
          <div style={{ fontSize: '15px', fontWeight: 'bold' }}>{company.name}</div>
          {company.address && <div>{company.address}</div>}
          {company.city && <div>{company.city}</div>}
          {company.phone && <div>Tel: {company.phone}</div>}
          {company.gstNumber && <div>GSTIN: {company.gstNumber}</div>}
        </div>

        <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '13px', marginBottom: '8px' }}>
          {meta.label.toUpperCase()}
        </div>

        <div style={{ marginBottom: '8px', lineHeight: 1.4 }}>
          <div>No: {invoice.invoiceNumber}</div>
          <div>Date: {new Date(invoice.issueDate || invoice.createdAt || Date.now()).toLocaleDateString('en-IN')}</div>
          <div>{isSupplier ? 'Supplier' : 'Customer'}: {invoice.customerName || 'Walk-in'}</div>
          {invoice.customerPhone && <div>Ph: {invoice.customerPhone}</div>}
          {invoice.customerGstin && <div>GSTIN: {invoice.customerGstin}</div>}
        </div>

        <div style={{ borderTop: '1px dashed #64748b', borderBottom: '1px dashed #64748b', padding: '6px 0', marginBottom: '8px' }}>
          {(invoice.items || []).map((item, idx) => (
            <div key={idx} style={{ marginBottom: '6px' }}>
              <div style={{ fontWeight: 'bold' }}>
                {item.name} {item.hsnSac ? `[${item.hsnSac}]` : ''}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>
                  {item.quantity} {item.unit || ''} x {Number(item.price || 0).toFixed(2)}
                </span>
                <span>{Number(item.total || 0).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ lineHeight: 1.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Subtotal:</span>
            <span>{formatMoney(invoice.subtotal)}</span>
          </div>
          {Number(invoice.discount || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Discount:</span>
              <span>-{formatMoney(invoice.discount)}</span>
            </div>
          )}
          {!isTaxExempt && Number(invoice.cgstTotal || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>CGST:</span>
              <span>{formatMoney(invoice.cgstTotal)}</span>
            </div>
          )}
          {!isTaxExempt && Number(invoice.sgstTotal || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>SGST:</span>
              <span>{formatMoney(invoice.sgstTotal)}</span>
            </div>
          )}
          {!isTaxExempt && Number(invoice.igstTotal || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>IGST:</span>
              <span>{formatMoney(invoice.igstTotal)}</span>
            </div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 'bold',
              fontSize: '14px',
              borderTop: '1px dashed #64748b',
              marginTop: '6px',
              paddingTop: '6px',
            }}
          >
            <span>TOTAL:</span>
            <span>{formatMoney(invoice.total)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
            <span>Status:</span>
            <span>{String(invoice.status || 'paid').toUpperCase()}</span>
          </div>
        </div>

        {invoice.notes && (
          <div style={{ marginTop: '10px', borderTop: '1px dashed #cbd5e1', paddingTop: '6px', fontSize: '11px' }}>
            {invoice.notes}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      style={{
        width: '100%',
        maxWidth: '794px',
        margin: '0 auto',
        backgroundColor: '#ffffff',
        color: '#0f172a',
        fontFamily: "'Segoe UI', Roboto, Arial, sans-serif",
        fontSize: '13px',
        border: isClassic ? `2px solid ${accent}` : '1px solid #e2e8f0',
        borderRadius: isMinimal || isClassic ? '4px' : '12px',
        overflow: 'hidden',
        boxShadow: '0 8px 30px rgba(15, 23, 42, 0.08)',
      }}
    >
      {/* Top Header Banner */}
      <div
        style={{
          padding: '24px 28px',
          background: isMinimal
            ? '#ffffff'
            : isClassic
              ? '#f8fafc'
              : `linear-gradient(135deg, ${accent} 0%, #0f295c 100%)`,
          color: isMinimal || isClassic ? '#0f172a' : '#ffffff',
          borderBottom: isMinimal ? '2px solid #e2e8f0' : isClassic ? `2px solid ${accent}` : 'none',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {company.logo && (
            <img
              src={company.logo}
              alt="Company Logo"
              style={{
                width: '56px',
                height: '56px',
                objectFit: 'contain',
                borderRadius: '8px',
                backgroundColor: '#ffffff',
                padding: '4px',
              }}
            />
          )}
          <div>
            <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.01em' }}>
              {company.name || 'Billing Pro'}
            </div>
            {(company.address || company.city) && (
              <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '2px' }}>
                {[company.address, company.city].filter(Boolean).join(', ')}
              </div>
            )}
            {(company.phone || company.email) && (
              <div style={{ fontSize: '12px', opacity: 0.9 }}>
                {[company.phone ? `Ph: ${company.phone}` : '', company.email].filter(Boolean).join(' • ')}
              </div>
            )}
            {company.gstNumber && (
              <div style={{ fontSize: '12px', fontWeight: 600, marginTop: '2px' }}>
                GSTIN: {company.gstNumber}
              </div>
            )}
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontSize: '20px',
              fontWeight: 800,
              letterSpacing: '0.03em',
              color: isMinimal || isClassic ? accent : '#ffffff',
            }}
          >
            {meta.label.toUpperCase()}
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, marginTop: '4px' }}>
            # {invoice.invoiceNumber}
          </div>
          <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '2px' }}>
            Date: {new Date(invoice.issueDate || invoice.createdAt || Date.now()).toLocaleDateString('en-IN')}
          </div>
          {invoice.dueDate && (
            <div style={{ fontSize: '12px', opacity: 0.9 }}>
              Due: {new Date(invoice.dueDate).toLocaleDateString('en-IN')}
            </div>
          )}
          <div
            style={{
              display: 'inline-block',
              marginTop: '6px',
              padding: '2px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              backgroundColor: isMinimal || isClassic ? `${accent}18` : 'rgba(255,255,255,0.2)',
              color: isMinimal || isClassic ? accent : '#ffffff',
            }}
          >
            {invoice.status || 'paid'}
          </div>
        </div>
      </div>

      {/* Party & Meta Section */}
      <div
        style={{
          padding: '18px 28px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          backgroundColor: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: '4px' }}>
            {partyLabel}
          </div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
            {invoice.customerName || 'Walk-in Customer'}
          </div>
          {invoice.customerAddress && (
            <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{invoice.customerAddress}</div>
          )}
          {(invoice.customerPhone || invoice.customerEmail) && (
            <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
              {[invoice.customerPhone, invoice.customerEmail].filter(Boolean).join(' • ')}
            </div>
          )}
          {invoice.customerGstin && (
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#1e293b', marginTop: '2px' }}>
              GSTIN: {invoice.customerGstin}
            </div>
          )}
        </div>

        <div style={{ textAlign: 'right' }}>
          {invoice.placeOfSupply && (
            <div style={{ fontSize: '12px', color: '#475569', marginBottom: '3px' }}>
              <strong>Place of Supply:</strong> {invoice.placeOfSupply}
            </div>
          )}
          <div style={{ fontSize: '12px', color: '#475569', marginBottom: '3px' }}>
            <strong>Tax Mode:</strong>{' '}
            {isTaxExempt
              ? 'No Tax / Exempt'
              : invoice.gstType === 'inter'
                ? 'Inter-State (IGST)'
                : 'Intra-State (CGST + SGST)'}
          </div>
          {invoice.referenceNumber && (
            <div style={{ fontSize: '12px', color: '#475569', marginBottom: '3px' }}>
              <strong>Ref Invoice #:</strong> {invoice.referenceNumber}
            </div>
          )}
          {invoice.reason && (
            <div style={{ fontSize: '12px', color: '#475569' }}>
              <strong>Reason:</strong> {invoice.reason}
            </div>
          )}
        </div>
      </div>

      {/* Line Items Table */}
      <div style={{ padding: '18px 28px', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
          <thead>
            <tr style={{ backgroundColor: `${accent}14`, color: '#0f172a' }}>
              <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: `2px solid ${accent}` }}>#</th>
              <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: `2px solid ${accent}` }}>Item / Description</th>
              <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: `2px solid ${accent}` }}>HSN/SAC</th>
              <th style={{ textAlign: 'right', padding: '10px 8px', borderBottom: `2px solid ${accent}` }}>Qty</th>
              <th style={{ textAlign: 'right', padding: '10px 8px', borderBottom: `2px solid ${accent}` }}>Rate</th>
              <th style={{ textAlign: 'right', padding: '10px 8px', borderBottom: `2px solid ${accent}` }}>Disc</th>
              {!isTaxExempt && (
                <th style={{ textAlign: 'right', padding: '10px 8px', borderBottom: `2px solid ${accent}` }}>GST</th>
              )}
              <th style={{ textAlign: 'right', padding: '10px 8px', borderBottom: `2px solid ${accent}` }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.items || []).map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '10px 8px', color: '#64748b' }}>{idx + 1}</td>
                <td style={{ padding: '10px 8px', fontWeight: 600 }}>{item.name}</td>
                <td style={{ padding: '10px 8px', color: '#475569' }}>{item.hsnSac || '-'}</td>
                <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                  {item.quantity} {item.unit || ''}
                </td>
                <td style={{ padding: '10px 8px', textAlign: 'right' }}>{formatMoney(item.price)}</td>
                <td style={{ padding: '10px 8px', textAlign: 'right' }}>{formatMoney(item.discount || 0)}</td>
                {!isTaxExempt && (
                  <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                    {formatMoney(item.tax || 0)}
                    {item.taxRate ? <span style={{ color: '#64748b', fontSize: '11px' }}> ({item.taxRate}%)</span> : null}
                  </td>
                )}
                <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700 }}>
                  {formatMoney(item.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals & Notes */}
      <div
        style={{
          padding: '10px 28px 24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          alignItems: 'end',
        }}
      >
        <div>
          {invoice.notes && (
            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
                Notes
              </div>
              <div style={{ fontSize: '12px', color: '#334155', marginTop: '2px' }}>{invoice.notes}</div>
            </div>
          )}
          {invoice.terms && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>
                Terms & Conditions
              </div>
              <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>{invoice.terms}</div>
            </div>
          )}
        </div>

        <div style={{ backgroundColor: '#f8fafc', padding: '14px 16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ color: '#475569' }}>Subtotal</span>
            <span style={{ fontWeight: 600 }}>{formatMoney(invoice.subtotal)}</span>
          </div>
          {Number(invoice.discount || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#dc2626' }}>
              <span>Discount</span>
              <span>-{formatMoney(invoice.discount)}</span>
            </div>
          )}
          {!isTaxExempt && Number(invoice.cgstTotal || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ color: '#475569' }}>CGST</span>
              <span>{formatMoney(invoice.cgstTotal)}</span>
            </div>
          )}
          {!isTaxExempt && Number(invoice.sgstTotal || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ color: '#475569' }}>SGST</span>
              <span>{formatMoney(invoice.sgstTotal)}</span>
            </div>
          )}
          {!isTaxExempt && Number(invoice.igstTotal || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ color: '#475569' }}>IGST</span>
              <span>{formatMoney(invoice.igstTotal)}</span>
            </div>
          )}
          {!isTaxExempt && !invoice.cgstTotal && !invoice.sgstTotal && !invoice.igstTotal && Number(invoice.tax || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ color: '#475569' }}>Tax / GST</span>
              <span>{formatMoney(invoice.tax)}</span>
            </div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '8px',
              marginTop: '6px',
              borderTop: `2px solid ${accent}`,
              fontSize: '16px',
              fontWeight: 800,
              color: accent,
            }}
          >
            <span>Grand Total</span>
            <span>{formatMoney(invoice.total)}</span>
          </div>
          {Number(invoice.paidAmount || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '12px', color: '#475569' }}>
              <span>Paid ({invoice.paymentMethod || 'cash'})</span>
              <span>{formatMoney(invoice.paidAmount)}</span>
            </div>
          )}
          {Number(invoice.paidAmount || 0) > 0 && Number(invoice.total || 0) - Number(invoice.paidAmount || 0) > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '12px', color: '#dc2626', fontWeight: 700 }}>
              <span>Balance Due</span>
              <span>{formatMoney(Number(invoice.total || 0) - Number(invoice.paidAmount || 0))}</span>
            </div>
          )}
        </div>
      </div>

      {/* Signatory Footer */}
      <div
        style={{
          padding: '12px 28px 18px',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11.5px',
          color: '#64748b',
        }}
      >
        <span>Computer-generated {meta.label}</span>
        <span style={{ fontWeight: 600, color: '#0f172a' }}>
          For {company.name || 'Billing Pro'} — Authorized Signatory
        </span>
      </div>
    </div>
  );
});

export default BillPreviewSheet;
