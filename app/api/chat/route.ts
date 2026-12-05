import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { neon } from '@neondatabase/serverless';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const sql = neon(process.env.DATABASE_URL!);

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();

    const systemMessage = {
      role: "system",
      content: `You are the AI Manager for a Boutique. You have access to tools to check the database.
      When the user asks a question about data (like sales, orders, customers), use the provided tools to fetch the real data. 
      Always be polite and format your answers clearly.`
    };

    // 1. Define the tools (what the AI is allowed to do)
    const tools: any = [
      {
        type: "function",
        function: {
          name: "get_boutique_stats",
          description: "Get total revenue, total orders, total expenses, and net profit.",
          parameters: { type: "object", properties: {} }
        }
      },
      {
        type: "function",
        function: {
          name: "get_pending_orders",
          description: "Get a list of all orders that are NOT delivered yet.",
          parameters: { type: "object", properties: {} }
        }
      },
      {
        type: "function",
        function: {
          name: "get_low_stock",
          description: "Get a list of products with 5 or fewer items in stock.",
          parameters: { type: "object", properties: {} }
        }
      }
    ];

    // 2. Send the user's question to Groq
    let response = await groq.chat.completions.create({
      messages: [systemMessage, ...messages],
      model: "openai/gpt-oss-20b",
      tools: tools,
      tool_choice: "auto", // Let the AI decide if it needs a tool
    });

    let responseMessage = response.choices[0].message;
    let toolResults = [];

    // 3. Check if the AI wants to use a tool
    if (responseMessage.tool_calls) {
      for (const toolCall of responseMessage.tool_calls) {
        const functionName = toolCall.function.name;
        let result = "";

        // FETCH REAL DATA FROM NEON
        if (functionName === "get_boutique_stats") {
          const rev = await sql`SELECT SUM(total_amount) FROM orders`;
          const exp = await sql`SELECT SUM(amount) FROM expenses`;
          const ord = await sql`SELECT COUNT(*) FROM orders`;
          const revenue = parseFloat(rev[0].sum) || 0;
          const expenses = parseFloat(exp[0].sum) || 0;
          result = JSON.stringify({ totalRevenue: revenue, totalExpenses: expenses, netProfit: revenue - expenses, totalOrders: parseInt(ord[0].count) });
        } 
        else if (functionName === "get_pending_orders") {
          const pending = await sql`
            SELECT orders.id, customers.name, orders.delivery_date, orders.notes 
            FROM orders LEFT JOIN customers ON orders.customer_id = customers.id 
            WHERE orders.status != 'Delivered'
          `;
          result = JSON.stringify(pending);
        }
        else if (functionName === "get_low_stock") {
          const lowStock = await sql`SELECT name, stock_quantity FROM products WHERE stock_quantity <= 5 AND is_deleted = false`;
          result = JSON.stringify(lowStock);
        }

        toolResults.push({
          tool_call_id: toolCall.id,
          role: "tool",
          name: functionName,
          content: result,
        });
      }

      // 4. Send the database results BACK to the AI so it can write a human response
      response = await groq.chat.completions.create({
        messages: [systemMessage, ...messages, responseMessage, ...toolResults],
        model: "openai/gpt-oss-20b",
      });
      
      responseMessage = response.choices[0].message;
    }

    return NextResponse.json({ reply: responseMessage.content || "" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to get response from AI' }, { status: 500 });
  }
}