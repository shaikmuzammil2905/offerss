import React, { useState } from 'react';
import { Upload, Loader2, CheckCircle2 } from 'lucide-react';
import { uploadImageToCloudinary } from '../lib/cloudinary';

export default function CloudinaryUploadField({
  label = 'Upload Image',
  value = '',
  folder = 'offers-now',
  onUploaded,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const result = await uploadImageToCloudinary(file, folder);
      onUploaded(result);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '12px', color: '#ffd700', fontWeight: 700 }}>{label}</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <label style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          background: '#191920',
          border: '1.5px dashed rgba(255,215,0,0.45)',
          color: '#ffd700',
          padding: '9px 14px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: 800,
          cursor: uploading ? 'wait' : 'pointer',
        }}>
          {uploading ? <Loader2 size={15} className="spin" /> : <Upload size={15} />}
          <span>{uploading ? 'Uploading to Cloudinary...' : 'Choose Image'}</span>
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleFileChange} style={{ display: 'none' }} disabled={uploading} />
        </label>

        {value && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img src={value} alt="Preview" style={{ width: '44px', height: '44px', borderRadius: '8px', objectFit: 'cover', border: '1px solid rgba(255,215,0,0.4)' }} />
            <span style={{ fontSize: '11px', color: '#22c55e', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
              <CheckCircle2 size={13} /> Uploaded
            </span>
          </div>
        )}
      </div>
      {error && <span style={{ fontSize: '11px', color: '#ef4444' }}>{error}</span>}
    </div>
  );
}
