
"use client";

type Payment = {
  id: string;
  paymentMethod: string | null;
  status: string;
};

type PaymentMethodSummaryProps = {
  payments: Payment[];
  darkMode: boolean;
};

export default function PaymentMethodSummary({
  payments,
  darkMode,
}: PaymentMethodSummaryProps) {
  const demoCount = payments.filter(
    (payment) => payment.paymentMethod === "DEMO"
  ).length;

  const otherCount = payments.filter(
    (payment) =>
      payment.paymentMethod !== "DEMO" &&
      payment.paymentMethod !== null
  ).length;

  const unknownCount = payments.filter(
    (payment) => payment.paymentMethod === null
  ).length;

  const methods = [
    {
      name: "Demo Payment",
      count: demoCount,
      icon: "🧪",
      color: "text-indigo-500",
    },
    {
      name: "Other Methods",
      count: otherCount,
      icon: "💳",
      color: "text-blue-500",
    },
    {
      name: "Not Specified",
      count: unknownCount,
      icon: "❔",
      color: "text-yellow-500",
    },
  ];

  const cardStyle = darkMode
    ? "bg-gray-800 text-white"
    : "bg-white text-gray-900";

  return (
    <section className="mb-8">
      <div className={`rounded-xl p-6 shadow ${cardStyle}`}>
        <h2 className="mb-5 text-2xl font-bold">
          Payment Method Summary
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {methods.map((method) => (
            <div
              key={method.name}
              className="rounded-xl border border-gray-400/30 p-5"
            >
              <div className="mb-3 text-3xl">
                {method.icon}
              </div>

              <h3 className={`font-semibold ${method.color}`}>
                {method.name}
              </h3>

              <p className="mt-2 text-3xl font-bold">
                {method.count}
              </p>

              <p className="mt-1 text-sm opacity-70">
                Transactions
              </p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs opacity-60">
          This summary displays payment methods recorded in the
          demo database. It does not represent real gateway activity.
        </p>
      </div>
    </section>
  );
}
