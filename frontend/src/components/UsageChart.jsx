import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

function UsageChart({ usage }) {
  const data = [
    {
      metric: 'Uploads',
      value: usage?.currentCycleUploadCount || 0
    },
    {
      metric: 'Downloads',
      value: usage?.currentCycleDownloadCount || 0
    },
    {
      metric: 'Storage (MB)',
      value: Number(((usage?.currentCycleStorageUsed || 0) / 1024 / 1024).toFixed(2))
    }
  ];

  return (
    <div className="card chart-card">
      <p className="eyebrow">Usage pulse</p>
      <h2>Current cycle activity</h2>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="metric" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} />
            <Tooltip />
            <Bar dataKey="value" fill="#0f766e" radius={[10, 10, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default UsageChart;
