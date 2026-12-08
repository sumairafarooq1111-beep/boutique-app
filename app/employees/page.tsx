'use client';
import { useState, useEffect } from 'react';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [form, setForm] = useState({
    name: '',
    role: 'Tailor',
    phone: '',
    joining_date: new Date().toISOString().split('T')[0]
  });

  const fetchEmployees = async () => {
    const res = await fetch('/api/employees');
    const data = await res.json();
    if (Array.isArray(data)) setEmployees(data);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    setForm({ name: '', role: 'Tailor', phone: '', joining_date: new Date().toISOString().split('T')[0] });
    fetchEmployees(); 
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this employee?')) return;
    await fetch(`/api/employees?id=${id}`, { method: 'DELETE' });
    fetchEmployees();
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">👥 Employees & Tailors</h1>

      {/* Add Employee Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Add New Employee</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <input required type="text" placeholder="Full Name (e.g., Master Rafiq)" className="p-2 border rounded text-black" 
            value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />

          <select className="p-2 border rounded text-black"
            value={form.role} onChange={(e) => setForm({...form, role: e.target.value})}>
            <option value="Tailor">Tailor (Master)</option>
            <option value="Helper">Helper</option>
            <option value="Embroidery">Embroidery Worker</option>
            <option value="Manager">Manager</option>
            <option value="Other">Other</option>
          </select>

          <input type="text" placeholder="Phone Number (e.g., 03001234567)" className="p-2 border rounded text-black" 
            value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />

          <input type="date" className="p-2 border rounded text-black" 
            value={form.joining_date} onChange={(e) => setForm({...form, joining_date: e.target.value})} />
          
          <button type="submit" className="md:col-span-2 bg-pink-600 text-white font-bold py-2 px-4 rounded hover:bg-pink-700 transition">
            Save Employee
          </button>
        </form>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-600">ID</th>
              <th className="p-4 border-b font-semibold text-gray-600">Name</th>
              <th className="p-4 border-b font-semibold text-gray-600">Role</th>
              <th className="p-4 border-b font-semibold text-gray-600">Phone</th>
              <th className="p-4 border-b font-semibold text-gray-600">Joining Date</th>
              <th className="p-4 border-b font-semibold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp: any) => (
              <tr key={emp.id} className="border-b hover:bg-gray-50">
                <td className="p-4 text-gray-800">{emp.id}</td>
                <td className="p-4 font-medium text-gray-900">{emp.name}</td>
                <td className="p-4 text-gray-800">
                  <span className="bg-gray-100 px-2 py-1 rounded text-xs font-bold">{emp.role}</span>
                </td>
                <td className="p-4 text-gray-800">{emp.phone || '-'}</td>
                <td className="p-4 text-gray-800">{emp.joining_date || '-'}</td>
                <td className="p-4">
                  <button
                    onClick={() => handleDelete(emp.id)}
                    className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-gray-500">No employees found. Add one above!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}