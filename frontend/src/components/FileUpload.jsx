import { useState } from 'react';

function FileUpload({ onUpload, uploading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [tier, setTier] = useState('hot');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      return;
    }

    await onUpload(selectedFile, tier);
    setSelectedFile(null);
    setTier('hot');
    event.target.reset();
  };

  return (
    <div className="card">
      <p className="eyebrow">Upload</p>
      <h2>Push new objects into your tenant</h2>
      <form className="upload-form" onSubmit={handleSubmit}>
        <input
          type="file"
          onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
        />
        <select className="tier-select" value={tier} onChange={(e) => setTier(e.target.value)}>
          <option value="hot">Hot (Standard)</option>
          <option value="cool">Cool (Infrequent)</option>
          <option value="cold">Cold (Nearline)</option>
          <option value="archive">Archive (Vault)</option>
        </select>
        <button type="submit" className="button" disabled={!selectedFile || uploading}>
          {uploading ? 'Uploading...' : 'Upload file'}
        </button>
      </form>
      <p className="muted">
        Files are isolated per user and metered immediately for storage and request billing.
        Storage tier affects pricing — archive is cheapest to store but costliest to retrieve.
      </p>
    </div>
  );
}

export default FileUpload;
