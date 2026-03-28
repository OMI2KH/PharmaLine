'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { subscribe } from '../../utils/api';

export default function Subscribe() {
  const [tier, setTier] = useState('free');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { paymentUrl } = await subscribe({ tier });
      if (tier === 'free') {
        router.push('/dashboard');
      } else {
        window.location.href = paymentUrl;
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Choose Your Subscription</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSubmit}>
        <select value={tier} onChange={(e) => setTier(e.target.value)} className="w-full p-2 mb-4 border rounded">
          <option value="free">Free (Limited Features)</option>
          <option value="premium">Premium (1200 ETB/month)</option>
          <option value="enterprise">Enterprise (6000 ETB/month)</option>
        </select>
        <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">Subscribe</button>
      </form>
    </div>
  );
}