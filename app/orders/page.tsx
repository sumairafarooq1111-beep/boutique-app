'use client';
import ExportButton from '../ExportButton';
import QRCode from 'react-qr-code';
import { useState, useEffect } from 'react';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  
  const [form, setForm] = useState({
    customer_id: '',
    order_type: 'Tailoring',
    total_amount: '',
    paid_amount: '',
    delivery_date: '',
    notes: '',
    assigned_tailor: '',
    image_url: ''
  });
    const [measurements, setMeasurements] = useState<any[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
    const [productsList, setProductsList] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [employees, setEmployees] = useState<any[]>([]);
  const fetchData = async () => {
    const ordersRes = await fetch('/api/orders');
    const ordersData = await ordersRes.json();
    if (Array.isArray(ordersData)) setOrders(ordersData);

    const customersRes = await fetch('/api/customers');
    const customersData = await customersRes.json();
    if (Array.isArray(customersData)) setCustomers(customersData);
    const mRes = await fetch('/api/measurements');
    const mData = await mRes.json();
    if (Array.isArray(mData)) setMeasurements(mData);
        const productsRes = await fetch('/api/products');
    const productsData = await productsRes.json();
    if (Array.isArray(productsData)) setProductsList(productsData);
        const empRes = await fetch('/api/employees');
    const empData = await empRes.json();
    if (Array.isArray(empData)) setEmployees(empData);
  };

  useEffect(() => {
    fetchData();
  }, []);
    const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    
    await fetch(`/api/orders?id=${id}`, { method: 'DELETE' });
    fetchData(); // Refresh the list
  };
      const handleStatusChange = async (order: any, newStatus: string) => {
    // We send the whole order, but update the status
    const payload = {
      ...order,
      status: newStatus,
      // Ensure dates and numbers are formatted correctly
      delivery_date: order.delivery_date || null,
      total_amount: parseFloat(order.total_amount),
      paid_amount: parseFloat(order.paid_amount),
    };

    await fetch('/api/orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    fetchData(); // Refresh the table
  };
    const handleEditClick = (order: any) => {
    setForm({
      customer_id: order.customer_id.toString(),
      order_type: order.order_type,
      total_amount: order.total_amount.toString(),
      paid_amount: order.paid_amount.toString(),
      delivery_date: order.delivery_date || '',
      notes: order.notes || '',
      assigned_tailor: order.assigned_tailor || '',
      image_url: order.image_url || ''
    });
    setEditingId(order.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

    const handleSubmit = async (e: any) => {
    e.preventDefault();
    
    const payload = {
      ...form,
      customer_id: parseInt(form.customer_id),
      total_amount: parseFloat(form.total_amount),
      paid_amount: form.paid_amount ? parseFloat(form.paid_amount) : 0,
      delivery_date: form.delivery_date || null,
      status: editingId ? undefined : 'Pending' // Keep status if editing, default to Pending if new
    };

    if (editingId) {
      // If editing, we need to keep the current status
      const currentOrder = orders.find((o: any) => o.id === editingId);
      payload.status = currentOrder ? currentOrder.status : 'Pending';
      
      await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, ...payload }),
      });
      setEditingId(null);
    } else {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setForm({ customer_id: '', order_type: 'Tailoring', total_amount: '', paid_amount: '', delivery_date: '', notes: '', assigned_tailor: '', image_url: '' });
    fetchData(); 
  };
    // Filter orders based on search query
  const filteredOrders = orders.filter((o: any) => 
    (o.customer_name && o.customer_name.toLowerCase().includes(searchQuery.toLowerCase())) || 
    (o.assigned_tailor && o.assigned_tailor.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (o.notes && o.notes.toLowerCase().includes(searchQuery.toLowerCase()))
  );

    return (
    <div className="p-8 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">📦 Orders</h1>
        <ExportButton data={filteredOrders} fileName="Orders" />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">
          {editingId ? '✏️ Edit Order' : 'Create New Order'}
        </h2>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select required className="p-2 border rounded text-black" 
            value={form.customer_id} onChange={(e) => setForm({...form, customer_id: e.target.value})}>
            <option value="">Select a Customer...</option>
            {customers.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
            ))}
          </select>

          <select className="p-2 border rounded text-black"
            value={form.order_type} onChange={(e) => setForm({...form, order_type: e.target.value})}>
            <option value="Tailoring">Tailoring</option>
            <option value="Product">Product</option>
          </select>

          <input required type="number" placeholder="Total Amount (Rs)" className="p-2 border rounded text-black" 
            value={form.total_amount} onChange={(e) => setForm({...form, total_amount: e.target.value})} />

          <input type="number" placeholder="Advance Paid (Rs)" className="p-2 border rounded text-black" 
            value={form.paid_amount} onChange={(e) => setForm({...form, paid_amount: e.target.value})} />

          <input type="date" className="p-2 border rounded text-black" 
            value={form.delivery_date} onChange={(e) => setForm({...form, delivery_date: e.target.value})} />

                    <select 
            className="p-2 border rounded text-black"
            value={form.notes} 
            onChange={(e) => setForm({...form, notes: e.target.value})}
          >
            <option value="">Select Product / Notes...</option>
            {productsList.map((p: any) => (
              <option key={p.id} value={p.name}>{p.name} (Rs {p.price})</option>
            ))}
            <option value="Custom Tailoring">Custom Tailoring</option>
          </select>
                             <select 
            className="p-2 border rounded text-black"
            value={form.assigned_tailor} 
            onChange={(e) => setForm({...form, assigned_tailor: e.target.value})}
          >
            <option value="">Unassigned / Select Tailor...</option>
            {employees.map((emp: any) => (
              <option key={emp.id} value={emp.name}>{emp.name} ({emp.role})</option>
            ))}
          </select>
                    <input 
            type="url" 
            placeholder="Paste Image Link (e.g., https://...)" 
            className="p-2 border rounded text-black md:col-span-3" 
            value={form.image_url} 
            onChange={(e) => setForm({...form, image_url: e.target.value})} 
          />
          
                    <button type="submit" className="md:col-span-3 bg-pink-600 text-white font-bold py-2 px-4 rounded hover:bg-pink-700 transition">
            {editingId ? 'Update Order' : 'Save Order'}
          </button>
          
          {editingId && (
            <button 
              type="button" 
              onClick={() => { 
                setEditingId(null); 
                setForm({ customer_id: '', order_type: 'Tailoring', total_amount: '', paid_amount: '', delivery_date: '', notes: '', assigned_tailor: '', image_url: '' }); 
              }} 
              className="md:col-span-3 bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded hover:bg-gray-400 transition mt-2"
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>
      {/* 👇 ADD THE SEARCH BOX HERE 👇 */}
      <div className="mb-4">
        <input 
          type="text" 
          placeholder="🔍 Search by customer, product, or tailor..." 
          className="w-full md:w-1/2 p-3 border rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto"></div>
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-600">ID</th>
              <th className="p-4 border-b font-semibold text-gray-600">Customer</th>
              <th className="p-4 border-b font-semibold text-gray-600">Type</th>
              <th className="p-4 border-b font-semibold text-gray-600">Details / Product</th>
              <th className="p-4 border-b font-semibold text-gray-600">Total</th>
              <th className="p-4 border-b font-semibold text-gray-600">Paid</th>
              <th className="p-4 border-b font-semibold text-gray-600">Pending</th>
              <th className="p-4 border-b font-semibold text-gray-600">Delivery Date</th>
              <th className="p-4 border-b font-semibold text-gray-600">Tailor</th>
              <th className="p-4 border-b font-semibold text-gray-600">Design</th>
              <th className="p-4 border-b font-semibold text-gray-600">Status</th>
              <th className="p-4 border-b font-semibold text-gray-600">Measurements</th>
              <th className="p-4 border-b font-semibold text-gray-600">WhatsApp</th>
              <th className="p-4 border-b font-semibold text-gray-600">Print</th>
              <th className="p-4 border-b font-semibold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((o: any) => (
              <tr key={o.id} className="border-b hover:bg-gray-50">
                <td className="p-4 text-gray-800">{o.id}</td>
                <td className="p-4 font-medium text-gray-900">{o.customer_name || 'Unknown'}</td>
                <td className="p-4 text-gray-800">{o.order_type}</td>
                <td className="p-4 text-gray-600 italic">
                  {o.notes || '-'} 
                </td>
                <td className="p-4 text-gray-800">Rs {o.total_amount}</td>
                <td className="p-4 text-green-600 font-medium">Rs {o.paid_amount}</td>
                <td className="p-4 font-bold">
                  {(o.total_amount - o.paid_amount) > 0 ? (
                    <span className="text-red-600">
                      Rs {o.total_amount - o.paid_amount}
                    </span>
                  ) : (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                      Paid
                    </span>
                  )}
                </td>

                <td className="p-4 text-gray-800">{o.delivery_date || '-'}</td>
                <td className="p-4 font-medium text-blue-600">
                  {o.assigned_tailor || 'Unassigned'}
                </td>
                                <td className="p-4">
                  {o.image_url ? (
                    <a href={o.image_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">
                      📸 View
                    </a>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                               <td className="p-4">
                                    <select 
                    value={o.status || 'Pending'} 
                    onChange={(e) => handleStatusChange(o, e.target.value)} // <-- Change o.id to o here!
                    className="p-2 border rounded text-sm font-bold bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-pink-500 cursor-pointer"
                  >
                    <option value="Pending">🟡 Pending</option>
                    <option value="Cutting">✂️ Cutting</option>
                    <option value="Stitching">🧵 Stitching</option>
                    <option value="Ready">🟢 Ready</option>
                    <option value="Delivered">✅ Delivered</option>
                  </select>
                </td>
                                <td className="p-4">
                  <button
                    onClick={() => handleEditClick(o)}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition text-sm font-medium mr-2"
                  >
                    Edit
                  </button>
                </td>
                                               <td className="p-4">
                                    <button
                    onClick={() => {
                      const printWindow = window.open('', '_blank');
                      if (!printWindow) return;
                      
                      const qrData = encodeURIComponent(`Order #${o.id} | Customer: ${o.customer_name} | Total: Rs ${o.total_amount}`);
                      // We use a free API to generate the QR code image
                      const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${qrData}`;

                      printWindow.document.write(`
                        <html>
                          <head>
                            <title>Receipt #${o.id}</title>
                            <style>
                              body { font-family: Arial, sans-serif; padding: 20px; text-align: center; }
                              .receipt { border: 2px dashed #ccc; padding: 20px; max-width: 400px; margin: 0 auto; }
                              h1 { color: #db2777; margin-bottom: 5px; }
                              h2 { margin-top: 0; font-size: 16px; color: #666; }
                              .details { text-align: left; margin-top: 20px; line-height: 1.6; }
                              .bold { font-weight: bold; }
                              .footer { margin-top: 30px; font-size: 12px; color: #888; }
                              .qr-container { margin: 20px 0; display: flex; justify-content: center; }
                            </style>
                          </head>
                          <body>
                            <div class="receipt">
                              <h1>🌸 Boutique</h1>
                              <h2>Order Receipt</h2>
                              
                              <div class="details">
                                <p><span class="bold">Order #:</span> ${o.id}</p>
                                <p><span class="bold">Customer:</span> ${o.customer_name}</p>
                                <p><span class="bold">Type:</span> ${o.order_type}</p>
                                <p><span class="bold">Delivery Date:</span> ${o.delivery_date ? o.delivery_date.split('T')[0] : 'N/A'}</p>
                                <hr style="border: 1px solid #eee; margin: 10px 0;" />
                                <p><span class="bold">Total Amount:</span> Rs ${o.total_amount}</p>
                                <p><span class="bold">Advance Paid:</span> Rs ${o.paid_amount}</p>
                                <p style="color: red;"><span class="bold">Balance Due:</span> Rs ${o.total_amount - o.paid_amount}</p>
                              </div>

                              <div class="qr-container">
                                <img src="${qrImageUrl}" alt="QR Code" />
                              </div>
                              
                              <div class="footer">
                                Thank you for shopping with us!<br/>
                                Scan the QR code to view order details.
                              </div>
                            </div>
                            
                                                        <script>
                              // Find the QR image
                              const qrImg = document.querySelector('.qr-container img');
                              
                              if (qrImg) {
                                // If the image is already loaded, print immediately
                                if (qrImg.complete) {
                                  window.print();
                                  window.close();
                                } else {
                                  // Otherwise, wait for the image to load, THEN print
                                  qrImg.onload = () => {
                                    setTimeout(() => {
                                      window.print();
                                      window.close();
                                    }, 200);
                                  };
                                }
                              } else {
                                // Fallback if something goes wrong
                                window.print();
                                window.close();
                              }
                            </script>
                          </body>
                        </html>
                      `);
                      printWindow.document.close();
                    }}
                    className="bg-gray-100 text-gray-700 px-3 py-1 rounded hover:bg-gray-200 transition text-sm font-medium"
                  >
                    Print
                  </button>
                </td>
                                <td className="p-4">
                  <a
                    href={`https://wa.me/${o.customer_phone ? o.customer_phone.replace(/[^0-9]/g, '') : ''}?text=${encodeURIComponent(
                      `Hello ${o.customer_name}, your order #${o.id} is ready for pickup!\n\nTotal Amount: Rs ${o.total_amount}\nAdvance Paid: Rs ${o.paid_amount}\nBalance Due: Rs ${o.total_amount - o.paid_amount}\n\nThank you for choosing our Boutique! 🌸`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition text-sm font-medium"
                  >
                    WhatsApp
                  </a>
                </td>
                                <td className="p-4">
                  <button
                    onClick={() => {
                      const customerMeasurements = measurements.find((m: any) => m.customer_id === o.customer_id);
                      if (customerMeasurements) {
                        setSelectedCustomer(customerMeasurements);
                      } else {
                        alert("No measurements saved for this customer yet.");
                      }
                    }}
                    className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition text-sm font-medium"
                  >
                    📏 View Size
                  </button>
                </td>
                                <td className="p-4">
                  <button
                    onClick={() => handleDelete(o.id)}
                    className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={13} className="p-8 text-center text-gray-500">No orders found. Create one above!</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
            {/* MEASUREMENTS POPUP MODAL */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">📏 Measurements</h2>
              <button onClick={() => setSelectedCustomer(null)} className="text-gray-500 hover:text-red-500 text-xl font-bold">
                ✕
              </button>
            </div>
            
            <div className="space-y-3 text-gray-700">
              <p><strong>Customer ID:</strong> {selectedCustomer.customer_id}</p>
              <p><strong>Chest:</strong> {selectedCustomer.chest || '-'}</p>
              <p><strong>Waist:</strong> {selectedCustomer.waist || '-'}</p>
              <p><strong>Hip:</strong> {selectedCustomer.hip || '-'}</p>
              <p><strong>Shoulder:</strong> {selectedCustomer.shoulder || '-'}</p>
              <p><strong>Sleeve:</strong> {selectedCustomer.sleeve_length || '-'}</p>
              <p><strong>Notes:</strong> <span className="italic">{selectedCustomer.notes || 'None'}</span></p>
            </div>

            <button 
              onClick={() => setSelectedCustomer(null)} 
              className="mt-6 w-full bg-pink-600 text-white font-bold py-2 rounded hover:bg-pink-700 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
   );
  }