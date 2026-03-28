'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '../utils/auth';

export default function DrugCard({ drug, subscription }) {
  const router = useRouter();
  const { user } = useAuth();

  const handleOrder = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${user.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: drug.id, quantity: drug.moq }),
    }).then(res => res.json());
    if (res.orderId) {
      const paymentRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/payments/telebirr`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${user.token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: res.amount, orderId: res.orderId }),
      }).then(res => res.json());
      window.location.href = paymentRes.paymentUrl;
    } else {
      alert(res.error);
    }
  };

  const handleProvenance = () => {
    router.push(`/provenance/${drug.batch_no}`);
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h2 className="text-xl font-bold">{drug.name}</h2>
      <p>Batch: {drug.batch_no}</p>
      <p>Expiry: {new Date(drug.expiry).toLocaleDateString()}</p>
      <p>MOQ: {drug.moq}</p>
      <p>Price: {drug.price} ETB</p>
      <Image src={drug.qr_code} alt="QR Code" width={100} height={100} />
      {user.role === 'pharmacy' && (
        <>
          <button onClick={handleOrder} className="mt-2 bg-blue-500 text-white px-4 py-2 rounded">Order Now</button>
          {(subscription?.tier === 'premium' || subscription?.tier === 'enterprise') && (
            <button onClick={handleProvenance} className="mt-2 ml-2 bg-green-500 text-white px-4 py-2 rounded">View Provenance</button>
          )}
        </>
      )}
      {user.role === 'supplier' && (
        <button onClick={async () => {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/logistics/create-shipment`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${user.token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId: 1, destination: 'Addis Ababa' }), // Example
          }).then(res => res.json());
          alert(`Shipment created: ${res.trackingId}`);
        }} className="mt-2 bg-yellow-500 text-white px-4 py-2 rounded">Create Shipment</button>
      )}
    </div>
  );
}