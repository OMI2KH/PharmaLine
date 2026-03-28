'use client';
import { useAuth } from '../utils/auth';
import Link from 'next/link';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-blue-500 text-white p-4">
      <div className="max-w-7xl mx-auto flex justify-between">
        <Link href="/" className="text-xl font-bold">PharmaLine</Link>
        <div>
          {user ? (
            <>
              <span className="mr-4">{user.email} {user.verified && '✅'}</span>
              <button onClick={logout} className="bg-red-500 px-4 py-2 rounded">Logout</button>
            </>
          ) : (
            <Link href="/login" className="px-4 py-2 rounded">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}