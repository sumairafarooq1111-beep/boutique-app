import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    // 1. Existing Stats
    const customersCount = await sql`SELECT COUNT(*) FROM customers WHERE is_deleted = false`;
    const ordersData = await sql`SELECT COUNT(*), SUM(total_amount) FROM orders`;
    const pendingOrders = await sql`SELECT COUNT(*) FROM orders WHERE status != 'Delivered'`;
    const lowStock = await sql`SELECT COUNT(*) FROM products WHERE stock_quantity <= 5 AND is_deleted = false`;

    // 2. NEW: Fetch Total Expenses
    const expensesData = await sql`SELECT SUM(amount) FROM expenses`;
    const totalExpenses = parseFloat(expensesData[0].sum) || 0;

    // 3. NEW: Calculate Net Profit
    const totalRevenue = parseFloat(ordersData[0].sum) || 0;
    const netProfit = totalRevenue - totalExpenses;

    // 4. Fetch Due Orders
    const dueOrders = await sql`
      SELECT orders.id, orders.delivery_date, customers.name as customer_name, orders.notes
      FROM orders 
      LEFT JOIN customers ON orders.customer_id = customers.id
      WHERE orders.status != 'Delivered'
    `;

        // 1. Get Sales for the Last 7 Days
    const last7Days = await sql`
      SELECT 
        TO_CHAR(delivery_date, 'Dy') as day_name,
        SUM(total_amount) as daily_revenue
      FROM orders
      WHERE delivery_date >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY TO_CHAR(delivery_date, 'Dy'), delivery_date
      ORDER BY delivery_date ASC
    `;

    // 2. Get Sales by Category
        // 2. Get Sales by Category
    const categorySales = await sql`
      SELECT 
        COALESCE(p.category, 
          CASE 
            WHEN o.notes = 'Custom Tailoring' THEN 'Tailoring'
            WHEN o.notes IS NULL OR o.notes = '' THEN 'Other'
            ELSE 'Custom / Unlinked'
          END
        ) as category,
        SUM(o.total_amount) as total_sales
      FROM orders o
      LEFT JOIN products p ON o.notes = p.name
      GROUP BY COALESCE(p.category, 
          CASE 
            WHEN o.notes = 'Custom Tailoring' THEN 'Tailoring'
            WHEN o.notes IS NULL OR o.notes = '' THEN 'Other'
            ELSE 'Custom / Unlinked'
          END
        )
    `;

    return NextResponse.json({
      totalCustomers: parseInt(customersCount[0].count),
      totalOrders: parseInt(ordersData[0].count),
      totalRevenue: totalRevenue,
      pendingDeliveries: parseInt(pendingOrders[0].count),
      lowStockCount: parseInt(lowStock[0].count),
      totalExpenses: totalExpenses, // <-- NEW
      netProfit: netProfit,         // <-- NEW
      dueOrders: dueOrders,
      chartData7Days: last7Days,
      chartDataCategories: categorySales
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}