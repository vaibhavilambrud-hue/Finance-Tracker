import React, { useEffect, useState } from "react";
import { getReportApi } from "../features/reportsApi";
import "./reports.css";

const emptyReport = {
  summary: { income: 0, expenses: 0, balance: 0, transactionCount: 0 },
  monthly: [],
  categories: [],
};

const formatMoney = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const escapeCsvValue = (value) => {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
};

function Reports() {
  const [months, setMonths] = useState(6);
  const [report, setReport] = useState(emptyReport);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getReportApi(months)
      .then((data) => {
        if (active) setReport({ ...emptyReport, ...data });
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Unable to load report.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [months]);

  const maxMonthlyValue = Math.max(
    ...report.monthly.flatMap((month) => [month.income, month.expenses]),
    1,
  );
  const maxCategoryValue = Math.max(
    ...report.categories.map((category) => category.amount),
    1,
  );
  const savingsRate = report.summary.income > 0
    ? ((report.summary.balance / report.summary.income) * 100).toFixed(1)
    : "0.0";

  const handleDownloadExcel = () => {
    const rows = [
      ["Finance report", `Last ${months} months`],
      [],
      ["Summary", "Amount"],
      ["Total income", report.summary.income],
      ["Total expenses", report.summary.expenses],
      ["Net balance", report.summary.balance],
      ["Transactions", report.summary.transactionCount],
      [],
      ["Monthly activity"],
      ["Month", "Income", "Expenses"],
      ...report.monthly.map((month) => [month.label, month.income, month.expenses]),
      [],
      ["Spending by category"],
      ["Category", "Amount"],
      ...report.categories.map((category) => [category.name, category.amount]),
    ];

    const csv = rows.map((row) => row.map(escapeCsvValue).join(",")).join("\r\n");
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finance-report-${months}-months.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <main className="reports-page">
      <div className="reports-shell">
        <header className="reports-header">
          <div>
            <p className="reports-eyebrow">Financial overview</p>
            <h1 className="reports-title">Reports &amp; insights</h1>
            <p className="reports-subtitle">
              See where your money is coming from and going.
            </p>
          </div>
          <div className="reports-controls">
            <select
              className="reports-period"
              value={months}
              onChange={(event) => setMonths(Number(event.target.value))}
              aria-label="Report period"
            >
              <option value="3">Last 3 months</option>
              <option value="6">Last 6 months</option>
              <option value="12">Last 12 months</option>
            </select>
            <button type="button" className="reports-export reports-export--excel" onClick={handleDownloadExcel} disabled={loading}>
              Download Excel
            </button>
            <button type="button" className="reports-export reports-export--pdf" onClick={handlePrintPdf} disabled={loading}>
              Download PDF
            </button>
          </div>
        </header>

        {loading ? (
          <div className="reports-card reports-status">Loading your report...</div>
        ) : error ? (
          <div className="reports-card reports-status reports-error">{error}</div>
        ) : (
          <>
            <section className="reports-summary" aria-label="Financial summary">
              <article className="reports-stat reports-stat--income">
                <span>Total income</span>
                <strong>{formatMoney(report.summary.income)}</strong>
              </article>
              <article className="reports-stat reports-stat--expense">
                <span>Total expenses</span>
                <strong>{formatMoney(report.summary.expenses)}</strong>
              </article>
              <article className="reports-stat reports-stat--balance">
                <span>Net balance</span>
                <strong>{formatMoney(report.summary.balance)}</strong>
              </article>
              <article className="reports-stat">
                <span>Transactions</span>
                <strong>{report.summary.transactionCount}</strong>
              </article>
              <article className="reports-stat reports-stat--rate">
                <span>Savings rate</span>
                <strong>{savingsRate}%</strong>
              </article>
            </section>

            <section className="reports-grid">
              <article className="reports-card reports-card--wide">
                <div className="reports-card-header">
                  <div>
                    <h2 className="reports-card-title">Income vs expenses</h2>
                    <p className="reports-card-note">
                      Monthly activity for the selected period
                    </p>
                  </div>
                  <div className="reports-legend">
                    <span><i className="income-dot" />Income</span>
                    <span><i className="expense-dot" />Expenses</span>
                  </div>
                </div>

                {report.monthly.length === 0 ? (
                  <div className="reports-empty">No transaction data for this period.</div>
                ) : (
                  <div className="reports-chart">
                    {report.monthly.map((month) => (
                      <div className="reports-chart-column" key={month.key}>
                        <div
                          className="reports-bars"
                          title={`${month.label}: ${formatMoney(month.income)} income, ${formatMoney(month.expenses)} expenses`}
                        >
                          <span
                            className="reports-bar reports-bar--income"
                            style={{ height: `${Math.max((month.income / maxMonthlyValue) * 100, 2)}%` }}
                          />
                          <span
                            className="reports-bar reports-bar--expense"
                            style={{ height: `${Math.max((month.expenses / maxMonthlyValue) * 100, 2)}%` }}
                          />
                        </div>
                        <span className="reports-chart-label">{month.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </article>

              <article className="reports-card">
                <h2 className="reports-card-title">Spending by category</h2>
                <p className="reports-card-note">Expense distribution</p>
                {report.categories.length === 0 ? (
                  <div className="reports-empty">No expenses recorded.</div>
                ) : (
                  <div className="reports-category-list">
                    {report.categories.slice(0, 6).map((category) => (
                      <div className="reports-category-row" key={category.name}>
                        <div className="reports-category-meta">
                          <span>{category.name}</span>
                          <strong>{formatMoney(category.amount)}</strong>
                        </div>
                        <div className="reports-progress">
                          <span style={{ width: `${(category.amount / maxCategoryValue) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default Reports;
