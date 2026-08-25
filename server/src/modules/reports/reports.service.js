const TransactionModel = require("../transaction/transaction.model");

const getStartDate = (months) => {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months + 1);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);
    return startDate;
};

module.exports.getReportService = async (userId, months = 6) => {
    const safeMonths = Math.min(Math.max(Number(months) || 6, 1), 12);
    const transactions = await TransactionModel.find({
        userId,
        createdAt: { $gte: getStartDate(safeMonths) },
    })
        .populate("categoryId", "name")
        .sort({ createdAt: 1 })
        .lean();

    const monthlyMap = new Map();
    const categoryMap = new Map();
    let income = 0;
    let expenses = 0;

    transactions.forEach((transaction) => {
        const amount = Math.abs(Number(transaction.amount || 0));
        const date = new Date(transaction.createdAt);
        const monthKey = date.toISOString().slice(0, 7);
        const monthLabel = date.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
        });

        if (!monthlyMap.has(monthKey)) {
            monthlyMap.set(monthKey, {
                key: monthKey,
                label: monthLabel,
                income: 0,
                expenses: 0,
            });
        }

        const month = monthlyMap.get(monthKey);
        if (transaction.type === "income") {
            income += amount;
            month.income += amount;
        } else {
            expenses += amount;
            month.expenses += amount;

            const categoryName = transaction.categoryId?.name || "Uncategorized";
            categoryMap.set(categoryName, (categoryMap.get(categoryName) || 0) + amount);
        }
    });

    return {
        periodMonths: safeMonths,
        summary: {
            income,
            expenses,
            balance: income - expenses,
            transactionCount: transactions.length,
        },
        monthly: Array.from(monthlyMap.values()),
        categories: Array.from(categoryMap.entries())
            .map(([name, amount]) => ({ name, amount }))
            .sort((first, second) => second.amount - first.amount),
    };
};
