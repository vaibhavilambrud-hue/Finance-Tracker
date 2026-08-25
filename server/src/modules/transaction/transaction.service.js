const TransactionModel = require("./transaction.model");

module.exports.createTransactionService = async (transactionData) => {
  try {
    return await TransactionModel.create(transactionData);
  } catch (error) {
    throw error;
  }
};

module.exports.getAllTransactionsService = async (userId) => {
  try {
    return await TransactionModel.find({ userId });
  } catch (error) {
    throw error;
  }
};

module.exports.getTransactionByIdService = async (transactionId, userId) => {
  try {
    return await TransactionModel.findOne({ _id: transactionId, userId });
  } catch (error) {
    throw error;
  }
};

module.exports.updateTransactionService = async (
  transactionId,
  userId,
  transactionData,
) => {
  try {
    return await TransactionModel.findOneAndUpdate(
      { _id: transactionId, userId },
      transactionData,
      { new: true },
    );
  } catch (error) {
    throw error;
  }
};

module.exports.deleteTransactionService = async (transactionId, userId) => {
  try {
    return await TransactionModel.findOneAndDelete({ _id: transactionId, userId });
  } catch (error) {
    throw error;
  }
};