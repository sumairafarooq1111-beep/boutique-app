'use client';
import { useState, useEffect } from 'react';

export default function HistoryPage() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const fetchHistory = async () => {
      // We will create this API route in a moment
      const res = await fetch('/api/history'); 
      const data = await res.json();
      if (Array.isArray(data)) setLogs(data);
    };
    fetchHistory();
  }, []);

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">📜 System History</h1>
      <p className="text-gray-600 mb-6">This page shows every action taken in the system, including deleted items.</p>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b">Date & Time</th>
              <th className="p-4 border-b">Table</th>
              <th className="p-4 border-b">Action</th>
              <th className="p-4 border-b">Record ID</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log: any) => (
              <tr key={log.id} className="border-b hover:bg-gray-50 text-sm">
                <td className="p-4 text-gray-700">{new Date(log.changed_at).toLocaleString()}</td>
                <td className="p-4 font-medium capitalize">{log.table_name}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    log.action === 'DELETE' ? 'bg-red-100 text-red-700' : 
                    log.action === 'INSERT' ? 'bg-green-100 text-green-700' : 
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {log.action}
                  </span>
                </td>
                <td className="p-4 text-gray-500">#{log.record_id}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr><td colSpan={4} className="p-8 text-center text-gray-500">No history found yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}