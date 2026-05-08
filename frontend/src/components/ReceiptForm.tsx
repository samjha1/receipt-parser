import { useEffect, useState } from 'react';

const defaultReceipt = {
  merchant: '',
  date: '',
  currency: 'USD',
  items: [] as Array<{ name: string; amount: number }>,
  total: 0
};

export default function ReceiptForm({ data, onChange, onSave, saving, saved }: any) {
  const [receipt, setReceipt] = useState<any>(data ?? defaultReceipt);

  useEffect(() => {
    setReceipt(data ?? defaultReceipt);
  }, [data]);

  const currency = receipt?.currency === 'INR' ? 'INR' : 'USD';
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency
  });

  const isEmptyReceipt =
    receipt?.merchant === '' &&
    receipt?.date === '' &&
    Array.isArray(receipt?.items) &&
    receipt.items.length === 0 &&
    receipt?.total === 0;

  const updateReceipt = (update: any) => {
    const next = { ...receipt, ...update };
    setReceipt(next);
    onChange?.(next);
  };

  const updateItem = (index: number, field: 'name' | 'amount', value: string) => {
    const items = Array.isArray(receipt.items) ? [...receipt.items] : [];
    items[index] = {
      ...items[index],
      [field]: field === 'amount' ? Number(value) || 0 : value
    };
    updateReceipt({ items });
  };

  const addItem = () => {
    const items = Array.isArray(receipt.items) ? [...receipt.items] : [];
    updateReceipt({ items: [...items, { name: '', amount: 0 }] });
  };

  const removeItem = (index: number) => {
    const items = Array.isArray(receipt.items) ? [...receipt.items] : [];
    items.splice(index, 1);
    updateReceipt({ items });
  };

  return (
    <div style={{ backgroundColor: '#ffffff', padding: 28, borderRadius: 24, boxShadow: '0 32px 90px rgba(15, 23, 42, 0.08)' }}>
      <div style={{ display: 'grid', gap: 20, marginBottom: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ minWidth: 280, flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#334155' }}>Merchant</label>
            <input
              value={receipt.merchant}
              onChange={(e) => updateReceipt({ merchant: e.target.value })}
              placeholder="Store name"
              style={{ width: '100%', borderRadius: 16, border: '1px solid #cbd5e1', padding: '14px 16px', fontSize: 16 }}
            />
          </div>
          <div style={{ minWidth: 220, flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#334155' }}>Date</label>
            <input
              value={receipt.date}
              onChange={(e) => updateReceipt({ date: e.target.value })}
              placeholder="MM/DD/YYYY"
              style={{ width: '100%', borderRadius: 16, border: '1px solid #cbd5e1', padding: '14px 16px', fontSize: 16 }}
            />
          </div>
          <div style={{ minWidth: 180 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#334155' }}>Currency</label>
            <select
              value={currency}
              onChange={(e) => updateReceipt({ currency: e.target.value })}
              style={{ width: '100%', borderRadius: 16, border: '1px solid #cbd5e1', padding: '14px 16px', fontSize: 16, background: '#fff' }}
            >
              <option value="USD">USD</option>
              <option value="INR">INR</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ minWidth: 280, flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#334155' }}>Total</label>
            <input
              type="number"
              value={receipt.total ?? 0}
              onChange={(e) => updateReceipt({ total: Number(e.target.value) || 0 })}
              min="0"
              step="0.01"
              style={{ width: '100%', borderRadius: 16, border: '1px solid #cbd5e1', padding: '14px 16px', fontSize: 16 }}
            />
          </div>
          <div style={{ minWidth: 220, textAlign: 'right' }}>
            <p style={{ margin: 0, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: 12 }}>Preview</p>
            <p style={{ margin: '10px 0 0', fontSize: 28, fontWeight: 700, color: '#0f172a' }}>{currencyFormatter.format(receipt.total ?? 0)}</p>
          </div>
        </div>
      </div>

      {isEmptyReceipt ? (
        <div style={{ borderRadius: 20, background: '#fef2f2', padding: 20, color: '#b91c1c' }}>
          <p style={{ margin: 0 }}>
            Receipt was parsed but no structured data could be extracted. Upload a clear image with printed store name, date, line items, and total amount.
          </p>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 260, padding: 20, borderRadius: 20, background: '#f8fafc' }}>
              <p style={{ margin: 0, color: '#475569', fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.12em' }}>Line items</p>
              <p style={{ margin: '12px 0 0', fontSize: 24, fontWeight: 700, color: '#0f172a' }}>{receipt.items?.length ?? 0}</p>
            </div>
            <div style={{ flex: 1, minWidth: 260, padding: 20, borderRadius: 20, background: '#f8fafc' }}>
              <p style={{ margin: 0, color: '#475569', fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.12em' }}>Data confidence</p>
              <p style={{ margin: '12px 0 0', fontSize: 24, fontWeight: 700, color: '#0f172a' }}>{receipt.merchant && receipt.date ? 'High' : 'Partial'}</p>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px', marginBottom: 18 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '14px 18px', color: '#475569', fontWeight: 700, fontSize: 14 }}>Item</th>
                <th style={{ textAlign: 'right', padding: '14px 18px', color: '#475569', fontWeight: 700, fontSize: 14 }}>Amount</th>
                <th style={{ padding: '14px 18px' }} />
              </tr>
            </thead>
            <tbody>
              {receipt.items?.map((item: any, index: number) => (
                <tr key={index} style={{ background: '#f8fafc', borderRadius: 16, overflow: 'hidden' }}>
                  <td style={{ padding: '12px 14px' }}>
                    <input
                      value={item.name}
                      onChange={(e) => updateItem(index, 'name', e.target.value)}
                      placeholder="Item name"
                      style={{ width: '100%', border: '1px solid #cbd5e1', borderRadius: 16, padding: '12px 14px', fontSize: 15 }}
                    />
                  </td>
                  <td style={{ padding: '12px 14px', width: 170 }}>
                    <input
                      type="number"
                      value={item.amount ?? 0}
                      onChange={(e) => updateItem(index, 'amount', e.target.value)}
                      min="0"
                      step="0.01"
                      style={{ width: '100%', border: '1px solid #cbd5e1', borderRadius: 16, padding: '12px 14px', fontSize: 15, textAlign: 'right' }}
                    />
                  </td>
                  <td style={{ padding: '12px 14px', width: 80, textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontWeight: 700 }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            type="button"
            onClick={addItem}
            style={{ border: '1px dashed #94a3b8', borderRadius: 16, padding: '14px 18px', background: '#f8fafc', color: '#334155', cursor: 'pointer', fontWeight: 600, marginBottom: 24 }}
          >
            + Add item
          </button>
        </>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <button
          onClick={onSave}
          disabled={saving || saved}
          style={{
            minWidth: 180,
            border: 'none',
            borderRadius: 16,
            padding: '14px 22px',
            backgroundColor: saved ? '#16a34a' : '#2563eb',
            color: '#ffffff',
            fontWeight: 700,
            cursor: saving || saved ? 'not-allowed' : 'pointer',
            boxShadow: saved ? '0 10px 28px rgba(22, 163, 74, 0.18)' : '0 10px 28px rgba(37, 99, 235, 0.18)'
          }}
        >
          {saved ? 'Saved' : saving ? 'Saving...' : 'Save receipt'}
        </button>

        {!isEmptyReceipt && saved && (
          <span style={{ color: '#166534', fontWeight: 600 }}>Receipt saved successfully — ready for submission.</span>
        )}
      </div>
    </div>
  );
}
