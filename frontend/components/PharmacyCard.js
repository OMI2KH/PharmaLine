export default function PharmacyCard({ pharmacy }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h2 className="text-xl font-bold">{pharmacy.email}</h2>
      <p>Status: {pharmacy.verified ? '✅ Verified' : 'Pending'}</p>
    </div>
  );
}