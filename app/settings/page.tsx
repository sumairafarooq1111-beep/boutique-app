'use client';
import { useState } from 'react';

export default function SettingsPage() {
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword }),
    });

    if (res.ok) {
      setMessage('Password updated successfully! Please use your new password next time you log in.');
      setNewPassword('');
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to update password.');
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">⚙️ Settings</h1>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Change Admin Password</h2>
        
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={5}
              placeholder="Enter new password (min 5 characters)"
              className="w-full p-3 border rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-pink-500"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          {message && <p className="text-green-600 font-medium bg-green-50 p-3 rounded">{message}</p>}
          {error && <p className="text-red-600 font-medium bg-red-50 p-3 rounded">{error}</p>}

          <button
            type="submit"
            className="bg-pink-600 text-white font-bold py-2 px-6 rounded hover:bg-pink-700 transition"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}