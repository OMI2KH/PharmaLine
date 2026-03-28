'use client';
import { useAuth } from '../utils/auth';
import VerifyUpload from './verify-upload/page';
import Dashboard from './dashboard/page';
import Login from './login/page';
import Subscribe from './subscribe/page';

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) return <div className="text-center mt-10">Loading...</div>;
  if (!user) return <Login />;
  if (!user.verified) return <VerifyUpload />;
  if (!user.tier || user.tier === 'free') return <Subscribe />;
  return <Dashboard />;
}