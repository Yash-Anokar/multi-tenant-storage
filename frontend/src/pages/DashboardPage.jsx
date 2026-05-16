import { useEffect, useState } from 'react';
import FileTable from '../components/FileTable';
import FileUpload from '../components/FileUpload';
import StatCard from '../components/StatCard';
import { getErrorMessage } from '../services/api';
import { changeTier, deleteFile, downloadFile, listFiles, restoreFile, uploadFile } from '../services/file.service';
import { getUsage } from '../services/usage.service';

function DashboardPage() {
  const [files, setFiles] = useState([]);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busyFileId, setBusyFileId] = useState('');
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);

    try {
      const [fileResult, nextUsage] = await Promise.all([listFiles(), getUsage()]);
      setFiles(fileResult.data || []);
      setUsage(nextUsage);
      setError('');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleUpload = async (file, tier) => {
    setUploading(true);
    setError('');

    try {
      await uploadFile(file, tier);
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (fileId) => {
    setBusyFileId(fileId);
    setError('');

    try {
      await deleteFile(fileId);
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyFileId('');
    }
  };

  const handleDownload = async (file) => {
    setBusyFileId(file.id);
    setError('');

    try {
      await downloadFile(file.id, file.fileName);
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyFileId('');
    }
  };

  const handleRestore = async (fileId) => {
    setBusyFileId(fileId);
    setError('');

    try {
      await restoreFile(fileId);
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyFileId('');
    }
  };

  const handleTierChange = async (fileId, newTier) => {
    setBusyFileId(fileId);
    setError('');

    try {
      await changeTier(fileId, newTier);
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyFileId('');
    }
  };

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Tenant dashboard</p>
          <h2>Manage uploads, storage tiers, and request activity in one place.</h2>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
      </section>

      <section className="stats-grid">
        <StatCard
          label="Current storage"
          value={usage?.storageUsedFormatted || '0 Bytes'}
          hint="Live metered usage"
        />
        <StatCard
          label="Uploads"
          value={String(usage?.uploadCount || 0)}
          hint="All-time upload requests"
        />
        <StatCard
          label="Downloads"
          value={String(usage?.downloadCount || 0)}
          hint="All-time download requests"
        />
      </section>

      <div className="dashboard-grid">
        <FileUpload onUpload={handleUpload} uploading={uploading} />
        <div className="card">
          <p className="eyebrow">Live view</p>
          <h2>Cycle snapshot</h2>
          {loading ? (
            <p className="muted">Loading dashboard data...</p>
          ) : (
            <div className="stack compact">
              <div className="info-row">
                <span>Cycle</span>
                <strong>{usage?.currentCycle}</strong>
              </div>
              <div className="info-row">
                <span>Cycle uploads</span>
                <strong>{usage?.currentCycleUploadCount || 0}</strong>
              </div>
              <div className="info-row">
                <span>Cycle downloads</span>
                <strong>{usage?.currentCycleDownloadCount || 0}</strong>
              </div>
              <div className="info-row">
                <span>Cycle storage</span>
                <strong>{usage?.currentCycleStorageUsedFormatted || '0 Bytes'}</strong>
              </div>
              <div className="info-row">
                <span>Cycle egress</span>
                <strong>{usage?.currentCycleEgressFormatted || '0 Bytes'}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      <FileTable
        files={files}
        busyFileId={busyFileId}
        onDelete={handleDelete}
        onDownload={handleDownload}
        onRestore={handleRestore}
        onTierChange={handleTierChange}
      />
    </div>
  );
}

export default DashboardPage;
