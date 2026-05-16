import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import {
  getAdminUsers,
  getAuditLogs,
  getRevenueOverview,
  getStorageOverview
} from '../services/admin.service';

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value || 0);

function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [userPagination, setUserPagination] = useState(null);
  const [storage, setStorage] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAdmin = async () => {
      try {
        const [storageData, revenueData, usersData, logsData] = await Promise.all([
          getStorageOverview(),
          getRevenueOverview(),
          getAdminUsers(),
          getAuditLogs(1, 50)
        ]);
        setStorage(storageData);
        setRevenue(revenueData);
        setUsers(usersData.data || []);
        setUserPagination(usersData.meta || null);
        setAuditLogs(logsData.data || []);
        setError('');
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadAdmin();
  }, []);

  if (user?.role !== 'admin') {
    return (
      <div className="stack">
        <div className="card">
          <p className="error-text">Admin access required.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Tenants' },
    { id: 'audit', label: 'Audit Log' }
  ];

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Admin Control Plane</p>
          <h2>Platform-wide storage, revenue, and tenant management.</h2>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
      </section>

      <div className="tab-bar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card">
          <p className="muted">Loading admin data...</p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <>
              <section className="stats-grid stats-grid-4">
                <StatCard
                  label="Total storage"
                  value={storage?.totalStorageUsedFormatted || '0 Bytes'}
                  hint="All tenants combined"
                />
                <StatCard
                  label="Total uploads"
                  value={String(storage?.totalUploadCount || 0)}
                  hint="Platform-wide"
                />
                <StatCard
                  label="Total downloads"
                  value={String(storage?.totalDownloadCount || 0)}
                  hint="Platform-wide"
                />
                <StatCard
                  label="Total egress"
                  value={storage?.totalEgressFormatted || '0 Bytes'}
                  hint="Bandwidth consumed"
                />
              </section>

              <section className="stats-grid">
                <StatCard
                  label="Historical revenue"
                  value={formatCurrency(revenue?.totalRevenue)}
                  hint={`${revenue?.totalBills || 0} closed bills`}
                />
                <StatCard
                  label="Current cycle"
                  value={revenue?.currentCycleKey || '-'}
                  hint={`Projected: ${formatCurrency(revenue?.projectedCurrentCycleRevenue)}`}
                />
                <StatCard
                  label="Projected breakdown"
                  value={formatCurrency(revenue?.projectedCurrentCycleRevenue)}
                  hint={`Storage: ${formatCurrency(revenue?.projectedCurrentCycleStorageCost)} · Requests: ${formatCurrency(revenue?.projectedCurrentCycleRequestCost)} · Retrieval: ${formatCurrency(revenue?.projectedCurrentCycleRetrievalCost)}`}
                />
              </section>

              {storage?.tierDistribution?.length > 0 && (
                <div className="card">
                  <p className="eyebrow">Storage tier distribution</p>
                  <h2>Files by tier class</h2>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Tier</th>
                          <th>Files</th>
                          <th>Total size</th>
                        </tr>
                      </thead>
                      <tbody>
                        {storage.tierDistribution.map((tier) => (
                          <tr key={tier.tier}>
                            <td>
                              <span className="pill pill-small">{tier.label}</span>
                            </td>
                            <td>{tier.fileCount}</td>
                            <td>{tier.totalSizeFormatted}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'users' && (
            <div className="card">
              <div className="table-header">
                <div>
                  <p className="eyebrow">Tenants</p>
                  <h2>Registered users</h2>
                </div>
                <span className="pill">
                  {userPagination?.totalUsers || users.length} total
                </span>
              </div>
              {users.length === 0 ? (
                <div className="empty-state">
                  <p>No users found.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Storage used</th>
                        <th>Uploads</th>
                        <th>Downloads</th>
                        <th>Egress</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td>
                            <span className={`pill pill-small ${u.role === 'admin' ? 'pill-accent' : ''}`}>
                              {u.role}
                            </span>
                          </td>
                          <td>{u.storageUsedFormatted}</td>
                          <td>{u.uploadCount}</td>
                          <td>{u.downloadCount}</td>
                          <td>{u.egressFormatted}</td>
                          <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="card">
              <div className="table-header">
                <div>
                  <p className="eyebrow">Audit trail</p>
                  <h2>Recent platform activity</h2>
                </div>
                <span className="pill">{auditLogs.length} entries</span>
              </div>
              {auditLogs.length === 0 ? (
                <div className="empty-state">
                  <p>No audit logs yet.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>User</th>
                        <th>Action</th>
                        <th>Resource</th>
                        <th>IP</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr key={log.id}>
                          <td>{new Date(log.createdAt).toLocaleString()}</td>
                          <td>{log.userName || 'System'}</td>
                          <td>
                            <span className="pill pill-small">{log.action}</span>
                          </td>
                          <td>{log.resourceType}{log.resourceId ? ` / ${log.resourceId.substring(0, 8)}…` : ''}</td>
                          <td>{log.ip || '-'}</td>
                          <td className="audit-meta">
                            {log.metadata && Object.keys(log.metadata).length > 0
                              ? Object.entries(log.metadata).map(([k, v]) => `${k}: ${v}`).join(', ')
                              : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default AdminPage;
