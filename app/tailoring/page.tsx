'use client';
import { useState, useEffect } from 'react';

export default function TailoringPage() {
  const [measurements, setMeasurements] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  
  const [form, setForm] = useState({
    customer_id: '',
    chest: '',
    waist: '',
    hip: '',
    shoulder: '',
    sleeve_length: '',
    notes: ''
  });
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchData = async () => {
    const mRes = await fetch('/api/measurements');
    const mData = await mRes.json();
    if (Array.isArray(mData)) setMeasurements(mData);

    const cRes = await fetch('/api/customers');
    const cData = await cRes.json();
    if (Array.isArray(cData)) setCustomers(cData);
  };

  useEffect(() => {
    fetchData();
  }, []);
    const handleEditClick = (m: any) => {
    setForm({
      customer_id: m.customer_id.toString(),
      chest: m.chest || '',
      waist: m.waist || '',
      hip: m.hip || '',
      shoulder: m.shoulder || '',
      sleeve_length: m.sleeve_length || '',
      notes: m.notes || ''
    });
    setEditingId(m.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

   const handleSubmit = async (e: any) => {
    e.preventDefault();
    
    const payload = {
      ...form,
      customer_id: parseInt(form.customer_id)
    };

    if (editingId) {
      await fetch('/api/measurements', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...payload }),
      });
      setEditingId(null);
    } else {
      await fetch('/api/measurements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setForm({ customer_id: '', chest: '', waist: '', hip: '', shoulder: '', sleeve_length: '', notes: '' });
    fetchData(); 
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">✂️ Tailoring Measurements</h1>

      {/* Add Measurement Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
               <h2 className="text-xl font-semibold mb-4 text-gray-700">
          {editingId ? '✏️ Edit Measurements' : 'Add New Measurements'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <select required className="p-2 border rounded text-black md:col-span-3" 
            value={form.customer_id} onChange={(e) => setForm({...form, customer_id: e.target.value})}>
            <option value="">Select a Customer...</option>
            {customers.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
            ))}
          </select>

          <input type="text" placeholder="Chest (e.g., 36 inches)" className="p-2 border rounded text-black" 
            value={form.chest} onChange={(e) => setForm({...form, chest: e.target.value})} />

          <input type="text" placeholder="Waist" className="p-2 border rounded text-black" 
            value={form.waist} onChange={(e) => setForm({...form, waist: e.target.value})} />

          <input type="text" placeholder="Hip" className="p-2 border rounded text-black" 
            value={form.hip} onChange={(e) => setForm({...form, hip: e.target.value})} />

          <input type="text" placeholder="Shoulder" className="p-2 border rounded text-black" 
            value={form.shoulder} onChange={(e) => setForm({...form, shoulder: e.target.value})} />

          <input type="text" placeholder="Sleeve Length" className="p-2 border rounded text-black" 
            value={form.sleeve_length} onChange={(e) => setForm({...form, sleeve_length: e.target.value})} />

          <input type="text" placeholder="Style Notes (e.g., Long Kurti)" className="p-2 border rounded text-black" 
            value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
          
                    <button type="submit" className="md:col-span-3 bg-pink-600 text-white font-bold py-2 px-4 rounded hover:bg-pink-700 transition">
            {editingId ? 'Update Measurements' : 'Save Measurements'}
          </button>
          
          {editingId && (
            <button 
              type="button" 
              onClick={() => { 
                setEditingId(null); 
                setForm({ customer_id: '', chest: '', waist: '', hip: '', shoulder: '', sleeve_length: '', notes: '' }); 
              }} 
              className="md:col-span-3 bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded hover:bg-gray-400 transition mt-2"
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Measurements Table */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-600">Customer</th>
              <th className="p-4 border-b font-semibold text-gray-600">Chest</th>
              <th className="p-4 border-b font-semibold text-gray-600">Waist</th>
              <th className="p-4 border-b font-semibold text-gray-600">Hip</th>
              <th className="p-4 border-b font-semibold text-gray-600">Shoulder</th>
              <th className="p-4 border-b font-semibold text-gray-600">Sleeve</th>
              <th className="p-4 border-b font-semibold text-gray-600">Notes</th>
              <th className="p-4 border-b font-semibold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {measurements.map((m: any) => (
              <tr key={m.id} className="border-b hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{m.customer_name || 'Unknown'}</td>
                <td className="p-4 text-gray-800">{m.chest || '-'}</td>
                <td className="p-4 text-gray-800">{m.waist || '-'}</td>
                <td className="p-4 text-gray-800">{m.hip || '-'}</td>
                <td className="p-4 text-gray-800">{m.shoulder || '-'}</td>
                <td className="p-4 text-gray-800">{m.sleeve_length || '-'}</td>
                <td className="p-4 text-gray-600 italic">{m.notes || '-'}</td>
                                <td className="p-4">
                  <button
                    onClick={() => handleEditClick(m)}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition text-sm font-medium"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {measurements.length === 0 && (
              <tr><td colSpan={8} className="p-8 text-center text-gray-500">No measurements found. Add one above!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}