'use client';
import ExportButton from '../ExportButton';
import { useCallback, useState, useEffect, FormEvent } from 'react'; // Fixed: Added FormEvent import

type Customer = {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  address: string | null; // Fixed: Added address to the type
};

export default function Home() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' });
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [customerHistory, setCustomerHistory] = useState<any>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Fetch customers when the page loads
  const fetchCustomers = useCallback(async () => {
    const res = await fetch('/api/customers');
    const data = await res.json();
    if (Array.isArray(data)) {
      setCustomers(data);
    }
  }, []);

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

    const handleEditClick = (customer: any) => {
    setForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || ''
    });
    setEditingId(customer.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle adding a new customer
    const handleSubmit = async (e: any) => {
    e.preventDefault();
    
    if (editingId) {
      // If editing, update the existing customer
      await fetch('/api/customers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...form }),
      });
      setEditingId(null); // Exit edit mode
    } else {
      // If not editing, create a new customer
      await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }
    
    setForm({ name: '', phone: '', email: '', address: '' }); // Clear form
    await fetchCustomers(); // Refresh the list
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this customer? Their history will be saved.')) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/customers?id=${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to delete customer');
      }

      await fetchCustomers();
    } catch (error) {
      console.error(error);
      window.alert('Could not delete the customer. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };
    // Filter customers based on search query
  const filteredCustomers = customers.filter((c: any) => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone.includes(searchQuery)
  );
    const handleViewProfile = async (customer: any) => {
    setSelectedCustomer(customer);
    setIsLoadingHistory(true);
    setCustomerHistory(null);

    const res = await fetch(`/api/customers/history?id=${customer.id}`);
    const data = await res.json();
    
    if (res.ok) {
      setCustomerHistory(data);
    }
    setIsLoadingHistory(false);
  };

  return (
    <main className="p-8 max-w-5xl mx-auto font-sans">
            <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">🌸 Boutique Management</h1>
        <ExportButton data={filteredCustomers} fileName="Customers" />
      </div>

      {/* Add Customer Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">
          {editingId ? '✏️ Edit Customer' : 'Add New Customer'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input required type="text" placeholder="Full Name" className="p-2 border rounded text-black" 
            value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
          <input required type="text" placeholder="Phone Number" className="p-2 border rounded text-black" 
            value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
          <input type="email" placeholder="Email (Optional)" className="p-2 border rounded text-black" 
            value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} />
          <input type="text" placeholder="Address" className="p-2 border rounded text-black" 
            value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} />
          
                             <button type="submit" className="md:col-span-2 bg-pink-600 text-white font-bold py-2 px-4 rounded hover:bg-pink-700 transition">
            {editingId ? 'Update Customer' : 'Save Customer'}
          </button>
          
          {editingId ? (
            <button 
              type="button" 
              onClick={() => { 
                setEditingId(null); 
                setForm({ name: '', phone: '', email: '', address: '' }); 
              }} 
              className="md:col-span-2 bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded hover:bg-gray-400 transition mt-2"
            >
              Cancel Edit
            </button>
          ) : null}
        </form>
      </div>

      {/* Customer List Table */}
            {/* Customer List Table */}
      
      {/* 👇 ADD THE SEARCH BOX HERE 👇 */}
      <div className="mb-4">
        <input 
          type="text" 
          placeholder="🔍 Search by name or phone number..." 
          className="w-full md:w-1/2 p-3 border rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden"></div>
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-600">ID</th>
              <th className="p-4 border-b font-semibold text-gray-600">Name</th>
              <th className="p-4 border-b font-semibold text-gray-600">Phone</th>
              <th className="p-4 border-b font-semibold text-gray-600">Email</th>
              <th className="p-4 border-b font-semibold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((c) => (
              <tr key={c.id} className="border-b hover:bg-gray-50">
                <td className="p-4 text-gray-800">{c.id}</td>
                <td 
  className="p-4 font-medium text-blue-600 cursor-pointer hover:underline"
  onClick={() => handleViewProfile(c)}
>
  {c.name}
</td>
                <td className="p-4 text-gray-800">{c.phone}</td>
                <td className="p-4 text-gray-600">{c.email || '-'}</td>
                                <td className="p-4">
                  <button
                    onClick={() => handleEditClick(c)}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition text-sm font-medium mr-2"
                  >
                    Edit
                  </button>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    disabled={deletingId === c.id}
                    className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {deletingId === c.id ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  No customers found. Add one above!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
            {/* 👇 CUSTOMER PROFILE MODAL 👇 */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center mb-4 border-b pb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">👤 {selectedCustomer.name}</h2>
                <p className="text-gray-500 text-sm">{selectedCustomer.phone} | {selectedCustomer.email || 'No email'}</p>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="text-gray-500 hover:text-red-500 text-2xl font-bold">
                ✕
              </button>
            </div>

            {isLoadingHistory ? (
              <p className="text-center text-gray-500 py-10">Loading history...</p>
            ) : customerHistory ? (
              <div className="space-y-6">
                
                {/* Measurements Section */}
                <div className="bg-pink-50 p-4 rounded-lg border border-pink-100">
                  <h3 className="font-bold text-pink-800 mb-2">📏 Saved Measurements</h3>
                  {customerHistory.measurements ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-700">
                      <p><strong>Chest:</strong> {customerHistory.measurements.chest || '-'}</p>
                      <p><strong>Waist:</strong> {customerHistory.measurements.waist || '-'}</p>
                      <p><strong>Hip:</strong> {customerHistory.measurements.hip || '-'}</p>
                      <p><strong>Shoulder:</strong> {customerHistory.measurements.shoulder || '-'}</p>
                      <p><strong>Sleeve:</strong> {customerHistory.measurements.sleeve_length || '-'}</p>
                      <p className="col-span-2 md:col-span-4"><strong>Notes:</strong> {customerHistory.measurements.notes || '-'}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No measurements saved yet.</p>
                  )}
                </div>

                {/* Lifetime Spend Section */}
                <div className="flex gap-4">
                  <div className="flex-1 bg-green-50 p-4 rounded-lg border border-green-100 text-center">
                    <p className="text-sm text-green-700 font-semibold uppercase">Total Orders</p>
                    <p className="text-3xl font-bold text-green-800">{customerHistory.orders.length}</p>
                  </div>
                  <div className="flex-1 bg-blue-50 p-4 rounded-lg border border-blue-100 text-center">
                    <p className="text-sm text-blue-700 font-semibold uppercase">Lifetime Spend</p>
                    <p className="text-3xl font-bold text-blue-800">
                      Rs {customerHistory.orders.reduce((sum: number, o: any) => sum + parseFloat(o.total_amount), 0)}
                    </p>
                  </div>
                </div>

                {/* Order History Table */}
                <div>
                  <h3 className="font-bold text-gray-800 mb-2">📦 Order History</h3>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-3 border-b">Date</th>
                          <th className="p-3 border-b">Details</th>
                          <th className="p-3 border-b">Total</th>
                          <th className="p-3 border-b">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customerHistory.orders.map((o: any) => (
                          <tr key={o.id} className="border-b hover:bg-gray-50">
                            <td className="p-3 text-gray-600">{o.delivery_date || 'N/A'}</td>
                            <td className="p-3 font-medium">{o.notes || o.order_type}</td>
                            <td className="p-3">Rs {o.total_amount}</td>
                            <td className="p-3">
                              <span className={`px-2 py-1 rounded text-xs font-bold ${o.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                {o.status || 'Pending'}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {customerHistory.orders.length === 0 && (
                          <tr><td colSpan={4} className="p-4 text-center text-gray-500">No orders yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            ) : (
              <p className="text-center text-red-500 py-10">Failed to load history.</p>
            )}
            
            <button 
              onClick={() => setSelectedCustomer(null)} 
              className="mt-6 w-full bg-gray-800 text-white font-bold py-2 rounded hover:bg-gray-900 transition"
            >
              Close Profile
            </button>
          </div>
        </div>
      )}
    </main>
  );
}