import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const amount = body.amount;

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Please enter a valid amount in paise" },
        { status: 400 }
      );
    }

    const orderId = `DEMO_${Date.now()}`;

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
        message: "Demo payment order created successfully",
        order: {
          id: orderId,
          amount,
          currency: "INR",
        },
        payment,
        demoMode: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create demo order error:", error);

    return NextResponse.json(
      { error: "Unable to create demo order" },
      { status: 500 }
    );
  }
}