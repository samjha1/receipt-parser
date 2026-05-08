
import { useState } from 'react';
import UploadBox from '../components/UploadBox';
import ReceiptForm from '../components/ReceiptForm';
import { parseReceipt, saveReceipt } from '../api/receiptApi';

const pageStyles = {
  page: {
    minHeight: '100vh',
    padding: '48px 24px',
    background: 'radial-gradient(circle at top left, #ffffff, #d4ebff 32%, #9dbff5 100%)',
    fontFamily: 'Inter, system-ui, sans-serif',
    color: '#1f2937'
  },
  container: {
    maxWidth: 1040,
    margin: '0 auto',
    display: 'grid',
    gap: 28
  },
  hero: {
    padding: 32,
    borderRadius: 24,
    background: '#ffffff',
    boxShadow: '0 24px 80px rgba(15, 23, 42, 0.08)'
  },
  heroHeading: {
    margin: 0,
    fontSize: 42,
    color: '#0f172a'
  },
  heroText: {
    marginTop: 16,
    fontSize: 18,
    lineHeight: 1.7,
    color: '#475569'
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 16,
    marginTop: 24
  },
  statCard: {
    borderRadius: 20,
    background: '#f8fafc',
    padding: 20,
    minHeight: 120
  }
};

export default function Home() {
  const [receipt, setReceipt] = useState<any>(null);
  const [editedReceipt, setEditedReceipt] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleUpload = async (file: File) => {
    setError(null);
    setSaved(false);
    setLoading(true);
    try {
      const data = await parseReceipt(file);
      setReceipt(data);
      setEditedReceipt(data);
    } catch (err: any) {
      console.error('Upload failed', err);
      setError(err?.response?.data?.error || err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReceiptChange = (updatedReceipt: any) => {
    setEditedReceipt(updatedReceipt);
    setSaved(false);
  };

  const handleSave = async () => {
    if (!editedReceipt) return;
    setError(null);
    setSaving(true);
    try {
      await saveReceipt(editedReceipt);
      setSaved(true);
    } catch (err: any) {
      console.error('Save failed', err);
      setError(err?.response?.data?.error || err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setReceipt(null);
    setEditedReceipt(null);
    setError(null);
    setSaved(false);
  };

  return (
    <div style={pageStyles.page}>
      <div style={pageStyles.container}>
        <section style={pageStyles.hero}>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ flex: 1, minWidth: 280 }}>
              <h1 style={pageStyles.heroHeading}>Receipt Parser</h1>
              <p style={pageStyles.heroText}>
                Turn a receipt image into clean structured data with one click. This polished interface is built for demo-ready projects and selected candidate presentations.
              </p>
            </div>
            <div style={pageStyles.statsRow}>
              <div style={pageStyles.statCard}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>Professional</p>
                <p style={{ marginTop: 10, color: '#64748b' }}>Looks polished enough for an assignment/demo.</p>
              </div>
              <div style={pageStyles.statCard}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>Structured</p>
                <p style={{ marginTop: 10, color: '#64748b' }}>Parses merchant, date, items, and total cleanly.</p>
              </div>
              <div style={pageStyles.statCard}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>Fast</p>
                <p style={{ marginTop: 10, color: '#64748b' }}>Upload a receipt and see the parsed result instantly.</p>
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div style={{ padding: 20, borderRadius: 20, background: '#fee2e2', color: '#991b1b' }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {!receipt && (
          <section style={{ display: 'grid', gap: 20 }}>
            <UploadBox onUpload={handleUpload} />
            <div style={{ padding: 24, background: '#ffffff', borderRadius: 24, boxShadow: '0 18px 50px rgba(15, 23, 42, 0.06)' }}>
              <h2 style={{ marginTop: 0, color: '#0f172a' }}>Tips for selection-ready receipts</h2>
              <ul style={{ paddingLeft: 20, color: '#475569', lineHeight: 1.9 }}>
                <li>Use a clear printed receipt photo with good lighting.</li>
                <li>Make sure store name, date, items, and total are visible.</li>
                <li>Avoid screenshots of invoices, bank statements, or app screens.</li>
                <li>Prefer paper receipts over handwritten notes.</li>
              </ul>
            </div>
          </section>
        )}

        {loading && (
          <section style={{ padding: 28, borderRadius: 24, background: '#ffffff', boxShadow: '0 18px 50px rgba(15, 23, 42, 0.08)', display: 'grid', gap: 12, alignItems: 'center' }}>
            <p style={{ margin: 0, color: '#0f172a', fontSize: 18, fontWeight: 700 }}>AI is checking your receipt...</p>
            <p style={{ margin: 0, color: '#475569', lineHeight: 1.7 }}>
              The image is uploaded and the AI is extracting merchant, date, items, and total now. This may take a few seconds.
            </p>
            <div style={{ width: '100%', height: 4, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
              <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 50%, #2563eb 100%)', animation: 'loadingBar 1.4s ease-in-out infinite' }} />
            </div>
            <style>{`@keyframes loadingBar { 0% { transform: translateX(-100%); } 50% { transform: translateX(0); } 100% { transform: translateX(100%); } }`}</style>
          </section>
        )}

        {editedReceipt && (
          <section style={{ display: 'grid', gap: 20 }}>
            <div style={{ padding: 24, borderRadius: 24, background: '#ffffff', boxShadow: '0 18px 50px rgba(15, 23, 42, 0.06)' }}>
              <p style={{ margin: 0, color: '#334155', fontWeight: 600 }}>
                Review the parsed receipt below. Edit any field, line item, or total before saving.
              </p>
            </div>
            <ReceiptForm data={editedReceipt} onChange={handleReceiptChange} onSave={handleSave} saving={saving} saved={saved} />
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                onClick={handleReset}
                style={{
                  border: '1px solid rgba(15, 23, 42, 0.12)',
                  borderRadius: 14,
                  background: '#ffffff',
                  padding: '12px 20px',
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                Upload another receipt
              </button>
              <p style={{ margin: 0, color: '#475569' }}>
                Ready for submission? Save the corrected receipt and show this polished output in your assignment.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
