'use client';
import { useState, useEffect } from 'react';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [form, setForm] = useState({
    name: '',
    phone: '',
    category: 'Fabric',
    address: '',
    amount_payable: '',
    notes: ''
  });

  const fetchSuppliers = async () => {
    const res = await fetch('/api/suppliers');
    const data = await res.json();
    if (Array.isArray(data)) setSuppliers(data);
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleEditClick = (supplier: any) => {
    setForm({
      name: supplier.name,
      phone: supplier.phone || '',
      category: supplier.category || 'Fabric',
      address: supplier.address || '',
      amount_payable: supplier.amount_payable ? supplier.amount_payable.toString() : '0',
      notes: supplier.notes || ''
    });
    setEditingId(supplier.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const payload = { ...form, amount_payable: parseFloat(form.amount_payable) || 0 };

    if (editingId) {
      await fetch('/api/suppliers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...payload }),
      });
      setEditingId(null);
    } else {
      await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setForm({ name: '', phone: '', category: 'Fabric', address: '', amount_payable: '', notes: '' });
    fetchSuppliers(); 
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this supplier?')) return;
    await fetch(`/api/suppliers?id=${id}`, { method: 'DELETE' });
    fetchSuppliers();
  };

  const filteredSuppliers = suppliers.filter((s: any) => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (s.phone && s.phone.includes(searchQuery)) ||
    (s.category && s.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">🚚 Supplier Management</h1>

      {/* Add Supplier Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">
          {editingId ? '✏️ Edit Supplier' : 'Add New Supplier'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <input required type="text" placeholder="Supplier Name (e.g., Faisal Fabrics)" className="p-2 border rounded text-black" 
            value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />

          <input type="text" placeholder="Phone Number" className="p-2 border rounded text-black" 
            value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />

          <select className="p-2 border rounded text-black"
            value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
            <option value="Fabric">Fabric</option>
            <option value="Accessories">Accessories (Lace, Buttons)</option>
            <option value="Packaging">Packaging (Bags, Boxes)</option>
            <option value="Tailoring Materials">Tailoring Materials</option>
            <option value="Other">Other</option>
          </select>

          <input type="text" placeholder="Address / Shop Location" className="p-2 border rounded text-black" 
            value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} />

          <input type="number" placeholder="Amount Payable to Supplier (Rs)" className="p-2 border rounded text-black" 
            value={form.amount_payable} onChange={(e) => setForm({...form, amount_payable: e.target.value})} />

          <input type="text" placeholder="Notes (e.g., Gives 10% discount)" className="p-2 border rounded text-black" 
            value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
          
          <button type="submit" className="md:col-span-2 bg-pink-600 text-white font-bold py-2 px-4 rounded hover:bg-pink-700 transition">
            {editingId ? 'Update Supplier' : 'Save Supplier'}
          </button>
          
          {editingId && (
            <button 
              type="button" 
              onClick={() => { 
                setEditingId(null); 
                setForm({ name: '', phone: '', category: 'Fabric', address: '', amount_payable: '', notes: '' }); 
              }} 
              className="md:col-span-2 bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded hover:bg-gray-400 transition"
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Search Bar */}
      <div className="mb-4">
        <input 
          type="text" 
          placeholder="🔍 Search by supplier name, phone, or category..." 
          className="w-full md:w-1/2 p-3 border rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-600">Name</th>
              <th className="p-4 border-b font-semibold text-gray-600">Category</th>
              <th className="p-4 border-b font-semibold text-gray-600">Phone</th>
              <th className="p-4 border-b font-semibold text-gray-600">Amount Payable</th>
              <th className="p-4 border-b font-semibold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredSuppliers.map((s: any) => (
              <tr key={s.id} className="border-b hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{s.name}</td>
                <td className="p-4 text-gray-800">
                  <span className="bg-gray-100 px-2 py-1 rounded text-xs">{s.category}</span>
                </td>
                <td className="p-4 text-gray-800">{s.phone || '-'}</td>
                <td className="p-4 font-bold text-red-600">Rs {s.amount_payable}</td>
                <td className="p-4 flex gap-2">
                  <button
                    onClick={() => handleEditClick(s)}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filteredSuppliers.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-gray-500">No suppliers found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}