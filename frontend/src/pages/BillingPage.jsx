import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import { getErrorMessage } from '../services/api';
import { getBillingHistory, getCurrentBill } from '../services/billing.service';

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(value || 0);

function BillingPage() {
  const [currentBill, setCurrentBill] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBilling = async () => {
      try {
        const [nextCurrentBill, nextHistory] = await Promise.all([
          getCurrentBill(),
          getBillingHistory()
        ]);
        setCurrentBill(nextCurrentBill);
        setHistory(nextHistory);
        setError('');
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadBilling();
  }, []);

  return (
    <div className="stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Billing</p>
          <h2>Review your current estimated charges and closed monthly billing history.</h2>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
      </section>

      {loading ? (
        <div className="card">
          <p className="muted">Loading billing data...</p>
        </div>
      ) : (
        <>
          <section className="stats-grid stats-grid-4">
            <StatCard
              label="Storage cost"
              value={formatCurrency(currentBill?.storageCost)}
              hint={currentBill?.storageUsedFormatted || '0 Bytes'}
            />
            <StatCard
              label="Request cost"
              value={formatCurrency(currentBill?.requestCost)}
              hint={`${currentBill?.requestCount || 0} requests`}
            />
            <StatCard
              label="Retrieval cost"
              value={formatCurrency(currentBill?.retrievalCost)}
              hint={currentBill?.egressFormatted || '0 Bytes egress'}
            />
            <StatCard
              label="Current total"
              value={formatCurrency(currentBill?.totalCost)}
              hint={`Cycle ${currentBill?.cycleKey || '-'}`}
            />
          </section>

          <div className="card">
            <div className="table-header">
              <div>
                <p className="eyebrow">History</p>
                <h2>Closed billing periods</h2>
              </div>
              <span className="pill">{history.length} bills</span>
            </div>

            {history.length === 0 ? (
              <div className="empty-state">
                <p>No closed billing periods yet.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Cycle</th>
                      <th>Storage</th>
                      <th>Requests</th>
                      <th>Egress</th>
                      <th>Storage cost</th>
                      <th>Request cost</th>
                      <th>Retrieval cost</th>
                      <th>Total</th>
                      <th>Billed at</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((bill) => (
                      <tr key={bill.id}>
                        <td>{bill.cycleKey}</td>
                        <td>{bill.storageUsedFormatted}</td>
                        <td>{bill.requestCount}</td>
                        <td>{bill.egressFormatted}</td>
                        <td>{formatCurrency(bill.storageCost)}</td>
                        <td>{formatCurrency(bill.requestCost)}</td>
                        <td>{formatCurrency(bill.retrievalCost)}</td>
                        <td>{formatCurrency(bill.totalCost)}</td>
                        <td>{new Date(bill.billingDate).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default BillingPage;
