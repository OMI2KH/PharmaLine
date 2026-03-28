'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '../../utils/auth';
import { getDrugs, getAnalytics, getSubscriptionStatus } from '../../utils/api';
import DrugCard from '../../components/DrugCard';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title);

export default function Dashboard() {
  const { user } = useAuth();
  const [drugs, setDrugs] = useState([]);
  const [search, setSearch] = useState('');
  const [analytics, setAnalytics] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [points, setPoints] = useState(0);

  useEffect(() => {
    async function fetchData() {
      const sub = await getSubscriptionStatus();
      setSubscription(sub);
      const drugsData = await getDrugs(search);
      setDrugs(drugsData);
      if (sub.tier === 'premium' || sub.tier === 'enterprise') {
        const analyticsData = await getAnalytics();
        setAnalytics(analyticsData);
      }
      const pointsData = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users/points`, {
        headers: { Authorization: `Bearer ${user.token}` },
      }).then(res => res.json());
      setPoints(pointsData.total);
    }
    fetchData();
  }, [search, user]);

  const handleRedeem = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users/rewards/redeem`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${user.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ points: 100 }),
    }).then(res => res.json());
    alert(res.message);
    setPoints(points - 100);
  };

  const chartData = {
    labels: analytics.map(a => a.name),
    datasets: [{ label: 'Order Count', data: analytics.map(a => a.order_count), backgroundColor: 'rgba(59, 130, 246, 0.5)' }],
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <p>Subscription: {subscription?.tier || 'Free'} | Points: {points}</p>
      {points >= 100 && <button onClick={handleRedeem} className="bg-green-500 text-white px-4 py-2 rounded mb-4">Redeem 100 Points</button>}
      {user.role === 'pharmacy' && (
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search drugs..."
          className="w-full p-2 mb-6 border rounded"
        />
      )}
      {subscription?.tier !== 'free' && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold">Demand Analytics</h2>
          <Bar data={chartData} options={{ responsive: true }} />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {drugs.map((drug) => (
          <DrugCard key={drug.id} drug={drug} subscription={subscription} />
        ))}
      </div>
    </div>
  );
}