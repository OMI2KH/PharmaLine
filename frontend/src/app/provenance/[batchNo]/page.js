'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '../../utils/auth';

export default function Provenance() {
  const { batch_no } = useParams();
  const { user } = useAuth();
  const [provenance, setProvenance] = useState(null);

  useEffect(() => {
    async function fetchProvenance() {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/drugs/provenance/${batch_no}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      }).then(res => res.json());
      setProvenance(res);
    }
    fetchProvenance();
  }, [batch_no, user]);

  if (!provenance) return <div>Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Drug Provenance</h1>
      <h2 className="text-xl">Drug: {provenance.product.name}</h2>
      <p>Batch: {provenance.product.batch_no}</p>
      <p>Supplier: {provenance.provenance.supplier}</p>
      <p>Timestamp: {new Date(provenance.provenance.timestamp).toLocaleString()}</p>
    </div>
  );
}