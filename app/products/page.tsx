'use client';
import { useState, useEffect } from 'react';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  
  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    stock_quantity: ''
  });

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    if (Array.isArray(data)) setProducts(data);
  };

  useEffect(() => {
    fetchProducts();
  }, []);
    const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product? History will be saved.')) return;
    
    await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
    fetchProducts(); // Refresh the list
  };
    const handleRestock = async (id: number, currentStock: number) => {
    const amount = window.prompt("How many items are you adding to the stock?");
    if (!amount || isNaN(Number(amount))) return;

    await fetch('/api/products', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, additionalStock: Number(amount) }),
    });
    fetchProducts(); // Refresh the table
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    
    const payload = {
      ...form,
      price: parseFloat(form.price),
      stock_quantity: parseInt(form.stock_quantity),
    };

    await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setForm({ name: '', category: '', price: '', stock_quantity: '' });
    fetchProducts(); 
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">🛍️ Products Inventory</h1>

      {/* Add Product Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Add New Product</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <input required type="text" placeholder="Product Name (e.g., Silk Dress)" className="p-2 border rounded text-black" 
            value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />

          <input type="text" placeholder="Category (e.g., Dress, Jewellery)" className="p-2 border rounded text-black" 
            value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} />

          <input required type="number" placeholder="Price (Rs)" className="p-2 border rounded text-black" 
            value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} />

          <input required type="number" placeholder="Stock Quantity" className="p-2 border rounded text-black" 
            value={form.stock_quantity} onChange={(e) => setForm({...form, stock_quantity: e.target.value})} />
          
          <button type="submit" className="md:col-span-2 bg-pink-600 text-white font-bold py-2 px-4 rounded hover:bg-pink-700 transition">
            Add Product
          </button>
        </form>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-max">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b font-semibold text-gray-600">ID</th>
              <th className="p-4 border-b font-semibold text-gray-600">Product Name</th>
              <th className="p-4 border-b font-semibold text-gray-600">Category</th>
              <th className="p-4 border-b font-semibold text-gray-600">Price</th>
              <th className="p-4 border-b font-semibold text-gray-600">Stock</th>
              <th className="p-4 border-b font-semibold text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: any) => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="p-4 text-gray-800">{p.id}</td>
                <td className="p-4 font-medium text-gray-900">{p.name}</td>
                <td className="p-4 text-gray-800">{p.category || '-'}</td>
                <td className="p-4 text-gray-800">Rs {p.price}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock_quantity > 5 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {p.stock_quantity} in stock
                  </span>
                </td>
                               <td className="p-4 flex gap-2">
                  {/* 👇 NEW RESTOCK BUTTON 👇 */}
                  <button
                    onClick={() => handleRestock(p.id, p.stock_quantity)}
                    className="bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200 transition text-sm font-medium"
                  >
                    + Restock
                  </button>

                  {/* Existing Delete Button */}
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition text-sm font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-gray-500">No products found. Add one above!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}