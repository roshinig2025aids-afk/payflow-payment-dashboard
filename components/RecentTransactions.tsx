
"use client";

type Payment = {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string | null;
  transactionId: string | null;
  createdAt: string;
};

type RecentTransactionsProps = {
  payments: Payment[];
  darkMode: boolean;
};

export default function RecentTransactions({
  payments,
  darkMode,
}: RecentTransactionsProps) {
  const recentPayments = [...payments]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const cardStyle = darkMode ? "bg-gray-800" : "bg-white";

  const headingStyle = darkMode
    ? "text-white"
    : "text-gray-900";

  const textStyle = darkMode
    ? "text-gray-300"
    : "text-gray-600";

  const rowStyle = darkMode
    ? "border-gray-700"
    : "border-gray-200";

  return (
    <section className={`mb-8 rounded-xl p-6 shadow ${cardStyle}`}>

      <h2 className={`mb-5 text-2xl font-bold ${headingStyle}`}>
        Recent Transactions
      </h2>

      {recentPayments.length === 0 ? (
        <p className={textStyle}>
          No transactions available yet.
        </p>
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead>
              <tr className={textStyle}>
                <th className="p-3">Order ID</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Method</th>
                <th className="p-3">Date & Time</th>
              </tr>
            </thead>

            <tbody>
              {recentPayments.map((payment) => (
                <tr
                  key={payment.id}
                  className={`border-t ${rowStyle}`}
                >
                  <td className={`break-all p-3 ${headingStyle}`}>
                    {payment.orderId}
                  </td>

                  <td className={`whitespace-nowrap p-3 ${headingStyle}`}>
                    ₹{(payment.amount / 100).toFixed(2)}
                  </td>

                  <td className="p-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        payment.status === "SUCCESS"
                          ? "bg-green-100 text-green-700"
                          : payment.status === "PENDING"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {payment.status}
                    </span>
                  </td>

                  <td className={`p-3 ${textStyle}`}>
                    {payment.paymentMethod ?? "-"}
                  </td>

                  <td className={`whitespace-nowrap p-3 ${textStyle}`}>
                    {new Date(payment.createdAt).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

    </section>
  );
}
