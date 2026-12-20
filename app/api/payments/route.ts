
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

// POST: Create a new payment
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { orderId, amount } = body;

    if (!orderId || !amount) {
      return NextResponse.json(
        { error: "Order ID and amount are required" },
        { status: 400 }
      );
    }

    if (
      typeof orderId !== "string" ||
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        { error: "Invalid order ID or amount" },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.create({
      data: {
        orderId,
        amount,
        currency: "INR",
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        message: "Payment created successfully",
        payment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Payment API error:", error);

    return NextResponse.json(
      { error: "Unable to create payment" },
      { status: 500 }
    );
  }
}

// GET: Fetch all payments
export async function GET() {
  try {
    const payments = await prisma.payment.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ payments });
  } catch (error) {
    console.error("Fetch payments error:", error);

    return NextResponse.json(
      { error: "Unable to fetch payments" },
      { status: 500 }
    );
  }
}
