
interface Props {
  onUpload: (file: File) => void;
}

export default function UploadBox({ onUpload }: Props) {
  return (
    <label
      style={{
        display: 'block',
        width: '100%',
        maxWidth: 660,
        margin: '0 auto',
        padding: '36px 28px',
        borderRadius: 24,
        border: '2px dashed #93c5fd',
        background: 'rgba(229, 246, 255, 0.9)',
        textAlign: 'center',
        cursor: 'pointer',
        color: '#0f172a'
      }}
    >
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Upload your receipt</div>
      <div style={{ color: '#475569', marginBottom: 18 }}>PNG or JPEG image of a printed receipt</div>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 18px', borderRadius: 16, background: '#ffffff', color: '#2563eb', fontWeight: 700 }}>
        Choose file
      </div>
      <input
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
        }}
      />
    </label>
  );
}
