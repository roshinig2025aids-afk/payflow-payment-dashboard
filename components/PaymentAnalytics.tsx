
"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

type Payment = {
  id: string;
  orderId: string;
  amount: number;
  status: string;
};

type PaymentAnalyticsProps = {
  payments: Payment[];
  darkMode: boolean;
};

export default function PaymentAnalytics({
  payments,
  darkMode,
}: PaymentAnalyticsProps) {
  const total = payments.length;

  const successCount = payments.filter(
    (p) => p.status === "SUCCESS"
  ).length;

  const pendingCount = payments.filter(
    (p) => p.status === "PENDING"
  ).length;

  const failedCount = payments.filter(
    (p) => p.status === "FAILED"
  ).length;

  const getPercentage = (count: number) =>
    total === 0 ? 0 : (count / total) * 100;

  const statusData = [
    { name: "Success", value: successCount, color: "#16a34a" },
    { name: "Pending", value: pendingCount, color: "#eab308" },
    { name: "Failed", value: failedCount, color: "#dc2626" },
  ];

  const amountData = [
    {
      name: "Success",
      amount: payments
        .filter((p) => p.status === "SUCCESS")
        .reduce((sum, p) => sum + p.amount / 100, 0),
    },
    {
      name: "Pending",
      amount: payments
        .filter((p) => p.status === "PENDING")
        .reduce((sum, p) => sum + p.amount / 100, 0),
    },
    {
      name: "Failed",
      amount: payments
        .filter((p) => p.status === "FAILED")
        .reduce((sum, p) => sum + p.amount / 100, 0),
    },
  ];

  const cardColor = darkMode ? "bg-gray-800" : "bg-white";
  const textColor = darkMode ? "#f3f4f6" : "#374151";
  const gridColor = darkMode ? "#4b5563" : "#e5e7eb";

  const summaryCards = [
    {
      title: "Successful",
      count: successCount,
      percentage: getPercentage(successCount),
      color: "text-green-500",
      bar: "bg-green-500",
    },
    {
      title: "Pending",
      count: pendingCount,
      percentage: getPercentage(pendingCount),
      color: "text-yellow-500",
      bar: "bg-yellow-500",
    },
    {
      title: "Failed",
      count: failedCount,
      percentage: getPercentage(failedCount),
      color: "text-red-500",
      bar: "bg-red-500",
    },
  ];

  return (
    <section className="mb-8" id="analytics">
      <h2 className="mb-5 text-2xl font-bold">
        Payment Analytics
      </h2>

      {/* Performance Summary */}

      <div className={`mb-6 rounded-xl p-6 shadow ${cardColor}`}>
        <h3 className="mb-5 text-xl font-bold">
          Payment Performance Summary
        </h3>

        <div className="mb-6">
          <p className="text-sm opacity-70">
            Total Transactions
          </p>
          <h2 className="text-3xl font-bold">{total}</h2>
        </div>

        <div className="space-y-6">
          {summaryCards.map((item) => (
            <div key={item.title}>
              <div className="mb-2 flex justify-between gap-3">
                <span className={`font-semibold ${item.color}`}>
                  {item.title}
                </span>

                <span className="text-sm">
                  {item.count} ({item.percentage.toFixed(1)}%)
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-200">
                <div
                  className={`h-full rounded-full ${item.bar}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        <div className={`rounded-xl p-5 shadow ${cardColor}`}>
          <h3 className="mb-4 text-lg font-semibold">
            Payment Status Distribution
          </h3>

          {total === 0 ? (
            <p>No payment data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className={`rounded-xl p-5 shadow ${cardColor}`}>
          <h3 className="mb-4 text-lg font-semibold">
            Payment Amount by Status
          </h3>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={amountData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
              />

              <XAxis
                dataKey="name"
                tick={{ fill: textColor }}
              />

              <YAxis tick={{ fill: textColor }} />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value).toFixed(2)}`
                }
              />

              <Legend />

              <Bar
                dataKey="amount"
                name="Amount (₹)"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </section>
  );
}
