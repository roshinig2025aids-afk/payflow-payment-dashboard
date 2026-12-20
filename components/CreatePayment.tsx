"use client";

import { useState } from "react";

type CreatePaymentProps = {
  onCreated: () => void;
};

export default function CreatePayment({
  onCreated,
}: CreatePaymentProps) {
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const rupees = Number(amount);

    if (!Number.isFinite(rupees) || rupees <= 0) {
      setMessage("Please enter a valid amount.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: Math.round(rupees * 100),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Payment creation failed");
      }

      setMessage(`Order created successfully! ID: ${data.order.id}`);
      setAmount("");
      onCreated();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-8 rounded-xl bg-white p-6 shadow">
      <h2 className="mb-4 text-xl font-bold text-gray-900">
        Create New Demo Payment
      </h2>

      <form onSubmit={handleSubmit}>
        <label className="mb-2 block text-gray-700">
          Enter Amount (₹)
        </label>

        <input
          type="number"
          min="1"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Example: 1999"
          className="mb-4 w-full rounded-lg border p-3 text-gray-900"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Payment"}
        </button>
      </form>

      {message && (
        <p className="mt-4 break-all text-sm text-gray-700">
          {message}
        </p>
      )}
    </div>
  );
}