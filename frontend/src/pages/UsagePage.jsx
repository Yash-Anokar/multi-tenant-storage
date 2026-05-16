import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import UsageChart from '../components/UsageChart';
import { getErrorMessage } from '../services/api';
import { getUsage } from '../services/usage.service';

function UsagePage() {
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadUsage = async () => {
      try {
        const result = await getUsage();
        setUsage(result);
        setError('');
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadUsage();
  }, []);

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Usage analytics</p>
          <h2>Track storage growth and request volume across your current billing cycle.</h2>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
      </section>

      {loading ? (
        <div className="card">
          <p className="muted">Loading usage data...</p>
        </div>
      ) : (
        <>
          <section className="stats-grid">
            <StatCard
              label="Storage used"
              value={usage?.storageUsedFormatted || '0 Bytes'}
              hint="Current tenant footprint"
            />
            <StatCard
              label="Cycle uploads"
              value={String(usage?.currentCycleUploadCount || 0)}
              hint={`Cycle ${usage?.currentCycle || '-'}`}
            />
            <StatCard
              label="Cycle downloads"
              value={String(usage?.currentCycleDownloadCount || 0)}
              hint="Metered request volume"
            />
          </section>

          <UsageChart usage={usage} />
        </>
      )}
    </div>
  );
}

export default UsagePage;

