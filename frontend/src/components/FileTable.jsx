function FileTable({ files, busyFileId, onDelete, onDownload, onRestore, onTierChange }) {
  return (
    <div className="card">
      <div className="table-header">
        <div>
          <p className="eyebrow">Objects</p>
          <h2>Stored files</h2>
        </div>
        <span className="pill">{files.length} total</span>
      </div>
      {files.length === 0 ? (
        <div className="empty-state">
          <p>No files uploaded yet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Size</th>
                <th>Tier</th>
                <th>Provider</th>
                <th>Uploaded</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={file.id} className={file.isDeleted ? 'row-deleted' : ''}>
                  <td>{file.fileName}</td>
                  <td>{file.fileSizeFormatted}</td>
                  <td>
                    <TierBadge
                      tier={file.storageTier}
                      label={file.storageTierLabel}
                      fileId={file.id}
                      isDeleted={file.isDeleted}
                      onTierChange={onTierChange}
                    />
                  </td>
                  <td>{file.storageProvider}</td>
                  <td>{new Date(file.createdAt).toLocaleString()}</td>
                  <td>
                    {file.isDeleted ? (
                      <span className="pill pill-small pill-danger">Deleted</span>
                    ) : (
                      <span className="pill pill-small pill-success">Active</span>
                    )}
                  </td>
                  <td className="row-actions">
                    {file.isDeleted ? (
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => onRestore?.(file.id)}
                        disabled={busyFileId === file.id}
                      >
                        Restore
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="button button-secondary"
                          onClick={() => onDownload(file)}
                          disabled={busyFileId === file.id}
                        >
                          Download
                        </button>
                        <button
                          type="button"
                          className="button button-danger"
                          onClick={() => onDelete(file.id)}
                          disabled={busyFileId === file.id}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function TierBadge({ tier, label, fileId, isDeleted, onTierChange }) {
  const tierColors = {
    hot: 'pill-hot',
    cool: 'pill-cool',
    cold: 'pill-cold',
    archive: 'pill-archive'
  };

  const shortLabel = label?.split(' ')[0] || tier;

  if (isDeleted || !onTierChange) {
    return <span className={`pill pill-small ${tierColors[tier] || ''}`}>{shortLabel}</span>;
  }

  return (
    <select
      className="tier-select"
      value={tier}
      onChange={(e) => onTierChange(fileId, e.target.value)}
    >
      <option value="hot">Hot</option>
      <option value="cool">Cool</option>
      <option value="cold">Cold</option>
      <option value="archive">Archive</option>
    </select>
  );
}

export default FileTable;
