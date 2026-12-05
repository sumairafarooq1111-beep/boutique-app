'use client';
import { useState, useEffect } from 'react';
import Charts from '../Charts';

export default function DashboardPage() {
    const [data, setData] = useState({
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingDeliveries: 0,
    lowStockCount: 0,
    totalExpenses: 0, // <-- Add this
    netProfit: 0,     // <-- Add this
    dueOrders: [], 
    chartData7Days: [],        // <-- Add this
    chartDataCategories: []
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      const res = await fetch('/api/dashboard');
      const result = await res.json();
      setData(result);
    };
    fetchDashboard();
  }, []);

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">📊 Dashboard Overview</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1 */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-semibold uppercase">Total Customers</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{data.totalCustomers}</p>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <h3 className="text-gray-500 text-sm font-semibold uppercase">Total Orders</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{data.totalOrders}</p>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <h3 className="text-gray-500 text-sm font-semibold uppercase">Total Revenue</h3>
          <p className="text-4xl font-bold text-green-600 mt-2">Rs {data.totalRevenue}</p>
        </div>
                {/* Card: Total Expenses */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <h3 className="text-gray-500 text-sm font-semibold uppercase">Total Expenses</h3>
          <p className="text-4xl font-bold text-red-600 mt-2">Rs {data.totalExpenses}</p>
        </div>

        {/* Card: Net Profit */}
        <div className={`bg-white p-6 rounded-lg shadow-md border-l-4 ${data.netProfit >= 0 ? 'border-green-500' : 'border-red-500'}`}>
          <h3 className="text-gray-500 text-sm font-semibold uppercase">Net Profit</h3>
          <p className={`text-4xl font-bold mt-2 ${data.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            Rs {data.netProfit}
          </p>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <h3 className="text-gray-500 text-sm font-semibold uppercase">Pending Deliveries</h3>
          <p className="text-4xl font-bold text-orange-500 mt-2">{data.pendingDeliveries}</p>
        </div>
         

      </div>
       <Charts data7Days={data.chartData7Days} dataCategories={data.chartDataCategories} />
      
                {/* DUE DATE ALERT */}
      {data.dueOrders && data.dueOrders.filter((order: any) => {
        if (!order.delivery_date) return false;
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);
        
        // Format dates as YYYY-MM-DD
        const todayStr = today.toISOString().split('T')[0];
        const tomorrowStr = tomorrow.toISOString().split('T')[0];
        const orderDate = order.delivery_date.split('T')[0]; // Just in case Neon sends a timestamp

        return orderDate === todayStr || orderDate === tomorrowStr;
      }).length > 0 && (
        <div className="mt-8 bg-orange-100 border-l-4 border-orange-500 text-orange-800 p-4 rounded-md shadow-sm">
          <div className="flex items-start">
            <span className="text-2xl mr-3">🚨</span>
            <div className="w-full">
              <p className="font-bold mb-2">Urgent: Orders Due Today or Tomorrow!</p>
              <ul className="list-disc list-inside space-y-1">
                {data.dueOrders
                  .filter((order: any) => {
                    if (!order.delivery_date) return false;
                    const today = new Date();
                    const tomorrow = new Date();
                    tomorrow.setDate(today.getDate() + 1);
                    const todayStr = today.toISOString().split('T')[0];
                    const tomorrowStr = tomorrow.toISOString().split('T')[0];
                    const orderDate = order.delivery_date.split('T')[0];
                    return orderDate === todayStr || orderDate === tomorrowStr;
                  })
                  .map((order: any) => (
                  <li key={order.id}>
                    <span className="font-semibold">{order.customer_name}</span> - Order #{order.id} 
                    ({order.notes || 'No details'}) 
                    <span className="ml-2 text-sm bg-orange-200 px-2 py-0.5 rounded">
                      Due: {order.delivery_date.split('T')[0]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
      {/* 👆 END OF DUE DATE ALERT 👆 */}
      {/* LOW STOCK ALERT */}
      {data.lowStockCount > 0 && (
        <div className="mt-8 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-sm">
          <div className="flex items-center">
            <span className="text-2xl mr-3">⚠️</span>
            <div>
              <p className="font-bold">Low Stock Alert!</p>
              <p>You have <span className="font-bold">{data.lowStockCount}</span> item(s) running low on stock. Please check the Products page to restock.</p>
            </div>
          </div>
        </div>
      )}
      <div className="mt-10 bg-pink-50 p-6 rounded-lg border border-pink-200 text-pink-800">
        <h2 className="text-xl font-bold mb-2">Welcome to your Boutique! 🌸</h2>
        <p>Use the sidebar on the left to manage your Customers, Orders, Tailoring measurements, and Products. Every action you take is automatically saved in your History log.</p>
      </div>
    </div>
  );
}