import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { orderId, outcome } = body;

    if (
      typeof orderId !== "string" ||
      !["SUCCESS", "FAILED"].includes(outcome)
    ) {
      return NextResponse.json(
        { error: "Invalid demo payment details" },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { orderId },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Payment order not found" },
        { status: 404 }
      );
    }

    if (payment.status !== "PENDING") {
      return NextResponse.json(
        { error: "Payment has already been processed" },
        { status: 409 }
      );
    }

    const updatedPayment = await prisma.payment.update({
      where: { orderId },
      data: {
        status: outcome,
        paymentMethod: "DEMO",
        transactionId:
          outcome === "SUCCESS"
            ? `TXN_${Date.now()}`
            : null,
      },
    });

    return NextResponse.json({
      message: `Demo payment ${outcome.toLowerCase()}`,
      payment: updatedPayment,
      demoMode: true,
    });
  } catch (error) {
    console.error("Demo payment error:", error);

    return NextResponse.json(
      { error: "Unable to process demo payment" },
      { status: 500 }
    );
  }
}