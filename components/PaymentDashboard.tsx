
"use client";

import { useEffect, useState } from "react";
import CreatePayment from "./CreatePayment";
import DashboardSidebar from "./DashboardSidebar";
import PaymentAnalytics from "./PaymentAnalytics";
import MonthlyPaymentReport from "./MonthlyPaymentReport";
import PaymentMethodSummary from "./PaymentMethodSummary";
import RecentTransactions from "./RecentTransactions";

type Payment = {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string | null;
  transactionId: string | null;
  createdAt: string;
  updatedAt: string;
};

export default function PaymentDashboard() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [dateRange, setDateRange] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [darkMode, setDarkMode] = useState(false);

  const paymentsPerPage = 5;

  async function loadPayments() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/payments");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load payments");
      }

      setPayments(data.payments || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  async function processPayment(
    orderId: string,
    outcome: "SUCCESS" | "FAILED"
  ) {
    try {
      setProcessing(orderId);

      const response = await fetch("/api/verify-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId, outcome }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Payment update failed");
      }

      await loadPayments();
      setSelectedPayment(null);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setProcessing("");
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  // Date range filtering

  const dateFilteredPayments = payments.filter((payment) => {
    if (dateRange === "ALL") return true;

    const paymentDate = new Date(payment.createdAt);
    const now = new Date();

    if (dateRange === "TODAY") {
      const startOfToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );

      return paymentDate >= startOfToday && paymentDate <= now;
    }

    const days = dateRange === "7_DAYS" ? 7 : 30;

    const startDate = new Date(now);
    startDate.setDate(now.getDate() - days);

    return paymentDate >= startDate && paymentDate <= now;
  });

  // Summary calculations

  const totalPayments = dateFilteredPayments.length;

  const successfulPayments = dateFilteredPayments.filter(
    (p) => p.status === "SUCCESS"
  );

  const pendingPayments = dateFilteredPayments.filter(
    (p) => p.status === "PENDING"
  );

  const failedPayments = dateFilteredPayments.filter(
    (p) => p.status === "FAILED"
  );

  const totalAmount = dateFilteredPayments.reduce(
    (total, p) => total + p.amount / 100,
    0
  );

  const successfulAmount = successfulPayments.reduce(
    (total, p) => total + p.amount / 100,
    0
  );

  // Search and status filtering

  const filteredPayments = dateFilteredPayments.filter((payment) => {
    const matchesFilter =
      filter === "ALL" || payment.status === filter;

    const searchValue = searchTerm.trim().toLowerCase();

    const matchesSearch =
      payment.orderId.toLowerCase().includes(searchValue) ||
      (payment.transactionId ?? "")
        .toLowerCase()
        .includes(searchValue) ||
      (payment.paymentMethod ?? "")
        .toLowerCase()
        .includes(searchValue) ||
      payment.status.toLowerCase().includes(searchValue);

    return matchesFilter && matchesSearch;
  });

  // Pagination

  const totalPages = Math.ceil(
    filteredPayments.length / paymentsPerPage
  );

  const currentPayments = filteredPayments.slice(
    (currentPage - 1) * paymentsPerPage,
    currentPage * paymentsPerPage
  );

  // CSV Export

  function exportCSV() {
    const headers = [
      "Order ID",
      "Transaction ID",
      "Amount",
      "Currency",
      "Payment Status",
      "Payment Method",
      "Created Date",
      "Updated Date",
    ];

    const rows = filteredPayments.map((payment) => [
      payment.orderId,
      payment.transactionId || "Not Available",
      (payment.amount / 100).toFixed(2),
      payment.currency,
      payment.status,
      payment.paymentMethod || "Not Specified",
      new Date(payment.createdAt).toLocaleString("en-IN"),
      new Date(payment.updatedAt).toLocaleString("en-IN"),
    ]);

    const escapeCSV = (value: string) => {
      return `"${value.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        row.map((value) => escapeCSV(String(value))).join(",")
      ),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "PayFlow-Payment-Report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  // Styling

  const pageStyle = darkMode
    ? "bg-gray-950 text-white"
    : "bg-gray-100 text-gray-900";

  const cardStyle = darkMode
    ? "bg-gray-800 text-white"
    : "bg-white text-gray-900";

  const inputStyle = darkMode
    ? "border-gray-600 bg-gray-700 text-white"
    : "border-gray-300 bg-white text-gray-900";

  function statusStyle(status: string) {
    if (status === "SUCCESS") {
      return "bg-green-100 text-green-700";
    }

    if (status === "PENDING") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-red-100 text-red-700";
  }

  return (
    <main
      id="dashboard"
      className={`min-h-screen p-4 md:p-8 ${pageStyle}`}
    >
      <div className="mx-auto max-w-7xl">

        {/* Header */}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Payment Dashboard
            </h1>

            <p className="mt-2 text-sm opacity-70">
              Manage and monitor your demo payments
            </p>
          </div>

          <button
            id="settings"
            onClick={() => setDarkMode(!darkMode)}
            className="rounded-lg bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700"
          >
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        {/* Sidebar */}

        <DashboardSidebar />

        {/* Date Range Filter */}

        <section className={`mb-8 rounded-xl p-6 shadow ${cardStyle}`}>
          <h2 className="mb-4 text-xl font-bold">
            Filter Payments by Date
          </h2>

          <select
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              setCurrentPage(1);
            }}
            className={`w-full max-w-sm rounded-lg border p-3 ${inputStyle}`}
          >
            <option value="ALL">All Time</option>
            <option value="TODAY">Today</option>
            <option value="7_DAYS">Last 7 Days</option>
            <option value="30_DAYS">Last 30 Days</option>
          </select>

          <p className="mt-3 text-sm opacity-70">
            Showing {totalPayments} payments for the selected period.
          </p>
        </section>

        {/* Summary Cards */}

        <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className={`rounded-xl p-6 shadow ${cardStyle}`}>
            <p className="text-sm opacity-70">Total Payments</p>
            <h2 className="mt-2 text-3xl font-bold">
              {totalPayments}
            </h2>
          </div>

          <div className={`rounded-xl p-6 shadow ${cardStyle}`}>
            <p className="text-sm opacity-70">Total Payment Amount</p>
            <h2 className="mt-2 text-3xl font-bold">
              ₹{totalAmount.toFixed(2)}
            </h2>
          </div>

          <div className={`rounded-xl p-6 shadow ${cardStyle}`}>
            <p className="text-sm opacity-70">Successful Payments</p>
            <h2 className="mt-2 text-3xl font-bold text-green-500">
              {successfulPayments.length}
            </h2>
          </div>

          <div className={`rounded-xl p-6 shadow ${cardStyle}`}>
            <p className="text-sm opacity-70">Successful Amount</p>
            <h2 className="mt-2 text-3xl font-bold text-green-500">
              ₹{successfulAmount.toFixed(2)}
            </h2>
          </div>

          <div className={`rounded-xl p-6 shadow ${cardStyle}`}>
            <p className="text-sm opacity-70">Pending Payments</p>
            <h2 className="mt-2 text-3xl font-bold text-yellow-500">
              {pendingPayments.length}
            </h2>
          </div>

          <div className={`rounded-xl p-6 shadow ${cardStyle}`}>
            <p className="text-sm opacity-70">Failed Payments</p>
            <h2 className="mt-2 text-3xl font-bold text-red-500">
              {failedPayments.length}
            </h2>
          </div>

        </section>

        {/* Create Payment */}

        <CreatePayment onCreated={loadPayments} />

        {/* Analytics */}

        <PaymentAnalytics
          payments={dateFilteredPayments}
          darkMode={darkMode}
        />

        {/* Monthly Payment Statistics */}

        <MonthlyPaymentReport
          payments={dateFilteredPayments}
          darkMode={darkMode}
        />

        {/* Payment Method Summary */}

        <PaymentMethodSummary
          payments={dateFilteredPayments}
          darkMode={darkMode}
        />

        {/* Recent Transactions */}

        <div id="recent-transactions">
          <RecentTransactions
            payments={dateFilteredPayments}
            darkMode={darkMode}
          />
        </div>

        {/* All Payments */}

        <section
          id="payments"
          className={`mb-8 rounded-xl p-6 shadow ${cardStyle}`}
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">
              All Payments
            </h2>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadPayments}
                className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Refresh Payments
              </button>

              <button
                onClick={exportCSV}
                className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
              >
                Export CSV
              </button>
            </div>
          </div>

          {/* Search */}

          <div className="mb-5 flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search by Order ID, Transaction ID, Method, or Status..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className={`min-w-0 flex-1 rounded-lg border p-3 ${inputStyle}`}
            />

            <button
              onClick={() => {
                setSearchTerm("");
                setCurrentPage(1);
              }}
              className="rounded-lg bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
            >
              Clear Search
            </button>
          </div>

          {/* Status Filters */}

          <div className="mb-5 flex flex-wrap gap-2">
            {["ALL", "SUCCESS", "PENDING", "FAILED"].map(
              (status) => (
                <button
                  key={status}
                  onClick={() => {
                    setFilter(status);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    filter === status
                      ? "bg-indigo-600 text-white"
                      : darkMode
                      ? "bg-gray-700 text-white"
                      : "bg-gray-200 text-gray-800"
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>

          {loading ? (
            <p className="py-8 text-center">Loading payments...</p>
          ) : error ? (
            <p className="py-8 text-center text-red-500">
              {error}
            </p>
          ) : filteredPayments.length === 0 ? (
            <p className="py-8 text-center opacity-70">
              No payments found.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-400">
                      <th className="p-3">Order ID</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Created At</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {currentPayments.map((payment) => (
                      <tr
                        key={payment.id}
                        className="border-b border-gray-500/30"
                      >
                        <td className="break-all p-3">
                          {payment.orderId}
                        </td>

                        <td className="whitespace-nowrap p-3">
                          ₹{(payment.amount / 100).toFixed(2)}
                        </td>

                        <td className="p-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                              payment.status
                            )}`}
                          >
                            {payment.status}
                          </span>
                        </td>

                        <td className="whitespace-nowrap p-3">
                          {new Date(
                            payment.createdAt
                          ).toLocaleString("en-IN")}
                        </td>

                        <td className="p-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() =>
                                setSelectedPayment(payment)
                              }
                              className="rounded bg-indigo-600 px-3 py-1 text-white"
                            >
                              View Details
                            </button>

                            {payment.status === "PENDING" && (
                              <>
                                <button
                                  disabled={
                                    processing === payment.orderId
                                  }
                                  onClick={() =>
                                    processPayment(
                                      payment.orderId,
                                      "SUCCESS"
                                    )
                                  }
                                  className="rounded bg-green-600 px-3 py-1 text-white disabled:opacity-50"
                                >
                                  Success
                                </button>

                                <button
                                  disabled={
                                    processing === payment.orderId
                                  }
                                  onClick={() =>
                                    processPayment(
                                      payment.orderId,
                                      "FAILED"
                                    )
                                  }
                                  className="rounded bg-red-600 px-3 py-1 text-white disabled:opacity-50"
                                >
                                  Fail
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm opacity-70">
                  Page {currentPage} of {Math.max(totalPages, 1)}
                </p>

                <div className="flex gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => page - 1)
                    }
                    className="rounded-lg bg-gray-600 px-4 py-2 text-white disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((page) => page + 1)
                    }
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Payment Details */}

        {selectedPayment && (
          <section className={`mb-8 rounded-xl p-6 shadow ${cardStyle}`}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                Payment Details
              </h2>

              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg bg-gray-600 px-4 py-2 text-white"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <p>
                <strong>Order ID:</strong>{" "}
                {selectedPayment.orderId}
              </p>

              <p>
                <strong>Amount:</strong>{" "}
                ₹{(selectedPayment.amount / 100).toFixed(2)}
              </p>

              <p>
                <strong>Currency:</strong>{" "}
                {selectedPayment.currency}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {selectedPayment.status}
              </p>

              <p>
                <strong>Payment Method:</strong>{" "}
                {selectedPayment.paymentMethod || "-"}
              </p>

              <p>
                <strong>Transaction ID:</strong>{" "}
                {selectedPayment.transactionId || "-"}
              </p>

              <p>
                <strong>Created At:</strong>{" "}
                {new Date(
                  selectedPayment.createdAt
                ).toLocaleString("en-IN")}
              </p>

              <p>
                <strong>Updated At:</strong>{" "}
                {new Date(
                  selectedPayment.updatedAt
                ).toLocaleString("en-IN")}
              </p>
            </div>
          </section>
        )}

        <p className="py-4 text-center text-xs opacity-60">
          College project demonstration only. Payments are simulated;
          no real money is collected.
        </p>

      </div>
    </main>
  );
}
