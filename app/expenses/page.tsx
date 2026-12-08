'use client';
import ExportButton from '../ExportButton';
import { useState, useEffect } from 'react';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [form, setForm] = useState({
    title: '',
    category: 'Fabric',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    notes: ''
  });
    const [editingId, setEditingId] = useState<number | null>(null);

  const fetchExpenses = async () => {
    const res = await fetch('/api/expenses');
    const data = await res.json();
    if (Array.isArray(data)) setExpenses(data);
  };

  useEffect(() => {
    fetchExpenses();
  }, []);
    const handleEditClick = (expense: any) => {
    setForm({
      title: expense.title,
      category: expense.category,
      amount: expense.amount.toString(),
      expense_date: expense.expense_date || '',
      notes: expense.notes || ''
    });
    setEditingId(expense.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

    const handleSubmit = async (e: any) => {
    e.preventDefault();
    const payload = { ...form, amount: parseFloat(form.amount) };

    if (editingId) {
      await fetch('/api/expenses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...payload }),
      });
      setEditingId(null);
    } else {
      await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setForm({ title: '', category: 'Fabric', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' });
    fetchExpenses(); 
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this expense?')) return;
    await fetch(`/api/expenses?id=${id}`, { method: 'DELETE' });
    fetchExpenses();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">💰 Expense Tracker</h1>
            <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">💰 Expense Tracker</h1>
        <ExportButton data={expenses} fileName="Expenses" />
      </div>

      {/* Add Expense Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">
          {editingId ? '✏️ Edit Expense' : 'Add New Expense'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <input required type="text" placeholder="Expense Title (e.g., Bought Silk)" className="p-2 border rounded text-black" 
            value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} />

          <select className="p-2 border rounded text-black"
            value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
            <option value="Fabric">Fabric</option>
            <option value="Salary">Salary</option>
            <option value="Rent">Rent</option>
            <option value="Utility">Utility (Electricity/Water)</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Other">Other</option>
          </select>

          <input required type="number" placeholder="Amount (Rs)" className="p-2 border rounded text-black" 
            value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} />

          <input type="date" className="p-2 border rounded text-black" 
            value={form.expense_date} onChange={(e) => setForm({...form, expense_date: e.target.value})} />

          <input type="text" placeholder="Notes (Optional)" className="p-2 border rounded text-black md:col-span-2" 
            value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
          
                    <button type="submit" className="md:col-span-3 bg-red-600 text-white font-bold py-2 px-4 rounded hover:bg-red-700 transition">
            {editingId ? 'Update Expense' : 'Add Expense'}
          </button>
          
          {editingId && (
            <button 
              type="button" 
              onClick={() => { 
                setEditingId(null); 
                setForm({ title: '', category: 'Fabric', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' }); 
              }} 
              className="md:col-span-3 bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded hover:bg-gray-400 transition mt-2"
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-600">Date</th>
              <th className="p-4 border-b font-semibold text-gray-600">Title</th>
              <th className="p-4 border-b font-semibold text-gray-600">Category</th>
              <th className="p-4 border-b font-semibold text-gray-600">Amount</th>
              <th className="p-4 border-b font-semibold text-gray-600">Notes</th>
              <th className="p-4 border-b font-semibold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e: any) => (
              <tr key={e.id} className="border-b hover:bg-gray-50">
                <td className="p-4 text-gray-800">{e.expense_date}</td>
                <td className="p-4 font-medium text-gray-900">{e.title}</td>
                <td className="p-4 text-gray-800">
                  <span className="bg-gray-100 px-2 py-1 rounded text-xs">{e.category}</span>
                </td>
                <td className="p-4 text-red-600 font-bold">Rs {e.amount}</td>
                <td className="p-4 text-gray-600 italic">{e.notes || '-'}</td>
                <td className="p-4">
                  <button
                    onClick={() => handleDelete(e.id)}
                    className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
                                <td className="p-4 flex gap-2">
                  <button
                    onClick={() => handleEditClick(e)}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(e.id)}
                    className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-gray-500">No expenses found. Add one above!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}