'use client';
import { useState, useEffect } from 'react';

export default function AssetsPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [form, setForm] = useState({
    name: '',
    category: '',
    purchase_date: '',
    cost: '',
    status: 'Working',
    notes: ''
  });

  const fetchAssets = async () => {
    const res = await fetch('/api/assets');
    const data = await res.json();
    if (Array.isArray(data)) setAssets(data);
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const payload = {
      ...form,
      cost: form.cost ? parseFloat(form.cost) : null,
      purchase_date: form.purchase_date || null
    };

    await fetch('/api/assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setForm({ name: '', category: '', purchase_date: '', cost: '', status: 'Working', notes: '' });
    fetchAssets(); 
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this asset?')) return;
    await fetch(`/api/assets?id=${id}`, { method: 'DELETE' });
    fetchAssets();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">🏢 Assets Register</h1>

      {/* Add Asset Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Add New Asset</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <input required type="text" placeholder="Asset Name (e.g., Sewing Machine)" className="p-2 border rounded text-black" 
            value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />

          <input type="text" placeholder="Category (e.g., Machine, Furniture)" className="p-2 border rounded text-black" 
            value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} />

          <input type="date" className="p-2 border rounded text-black" 
            value={form.purchase_date} onChange={(e) => setForm({...form, purchase_date: e.target.value})} />

          <input type="number" placeholder="Cost (Rs)" className="p-2 border rounded text-black" 
            value={form.cost} onChange={(e) => setForm({...form, cost: e.target.value})} />

          <select className="p-2 border rounded text-black"
            value={form.status} onChange={(e) => setForm({...form, status: e.target.value})}>
            <option value="Working">Working</option>
            <option value="Needs Repair">Needs Repair</option>
            <option value="Broken">Broken</option>
          </select>

          <input type="text" placeholder="Notes (e.g., Bought from Singer)" className="p-2 border rounded text-black" 
            value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
          
          <button type="submit" className="md:col-span-3 bg-pink-600 text-white font-bold py-2 px-4 rounded hover:bg-pink-700 transition">
            Save Asset
          </button>
        </form>
      </div>

      {/* Assets Table */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-600">ID</th>
              <th className="p-4 border-b font-semibold text-gray-600">Asset Name</th>
              <th className="p-4 border-b font-semibold text-gray-600">Category</th>
              <th className="p-4 border-b font-semibold text-gray-600">Purchase Date</th>
              <th className="p-4 border-b font-semibold text-gray-600">Cost</th>
              <th className="p-4 border-b font-semibold text-gray-600">Status</th>
              <th className="p-4 border-b font-semibold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a: any) => (
              <tr key={a.id} className="border-b hover:bg-gray-50">
                <td className="p-4 text-gray-800">{a.id}</td>
                <td className="p-4 font-medium text-gray-900">{a.name}</td>
                <td className="p-4 text-gray-800">{a.category || '-'}</td>
                <td className="p-4 text-gray-800">{a.purchase_date || '-'}</td>
                <td className="p-4 text-gray-800">{a.cost ? `Rs ${a.cost}` : '-'}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    a.status === 'Working' ? 'bg-green-100 text-green-800' : 
                    a.status === 'Needs Repair' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {a.status}
                  </span>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {assets.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-gray-500">No assets found. Add one above!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}