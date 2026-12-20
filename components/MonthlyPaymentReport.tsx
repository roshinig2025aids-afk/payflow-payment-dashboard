
"use client";

type Payment = {
  id: string;
  amount: number;
  status: string;
  createdAt: string;
};

type MonthlyPaymentReportProps = {
  payments: Payment[];
  darkMode: boolean;
};

export default function MonthlyPaymentReport({
  payments,
  darkMode,
}: MonthlyPaymentReportProps) {
  const monthlyData = new Map<
    string,
    {
      month: string;
      total: number;
      successful: number;
      failed: number;
      successfulAmount: number;
    }
  >();

  payments.forEach((payment) => {
    const date = new Date(payment.createdAt);

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    if (!monthlyData.has(key)) {
      monthlyData.set(key, {
        month: date.toLocaleString("en-IN", {
          month: "long",
          year: "numeric",
        }),
        total: 0,
        successful: 0,
        failed: 0,
        successfulAmount: 0,
      });
    }

    const record = monthlyData.get(key)!;

    record.total += 1;

    if (payment.status === "SUCCESS") {
      record.successful += 1;
      record.successfulAmount += payment.amount / 100;
    }

    if (payment.status === "FAILED") {
      record.failed += 1;
    }
  });

  const reports = Array.from(monthlyData.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map((item) => item[1]);

  const cardStyle = darkMode
    ? "bg-gray-800 text-white"
    : "bg-white text-gray-900";

  return (
    <section className={`mb-8 rounded-xl p-6 shadow ${cardStyle}`}>
      <h2 className="mb-5 text-2xl font-bold">
        Monthly Payment Statistics
      </h2>

      {reports.length === 0 ? (
        <p className="opacity-70">
          No monthly payment data available.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-400/30">
                <th className="p-3">Month</th>
                <th className="p-3">Total</th>
                <th className="p-3">Successful</th>
                <th className="p-3">Failed</th>
                <th className="p-3">Successful Amount</th>
              </tr>
            </thead>

            <tbody>
              {reports.map((report) => (
                <tr
                  key={report.month}
                  className="border-b border-gray-400/20"
                >
                  <td className="p-3 font-semibold">
                    {report.month}
                  </td>

                  <td className="p-3">
                    {report.total}
                  </td>

                  <td className="p-3 text-green-500">
                    {report.successful}
                  </td>

                  <td className="p-3 text-red-500">
                    {report.failed}
                  </td>

                  <td className="whitespace-nowrap p-3">
                    ₹{report.successfulAmount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-xs opacity-60">
        Amounts are based on successful simulated demo payments.
        No real money is collected.
      </p>
    </section>
  );
}
