/**
 * Ledger Management System
 * Handles financial transactions, balance tracking, and transaction history
 */

class Ledger {
  constructor() {
    this.transactions = [];
    this.balance = 0;
    this.transactionIdCounter = 1;
  }

  /**
   * Add a new transaction to the ledger
   * @param {string} type - Transaction type: 'income' or 'expense'
   * @param {number} amount - Transaction amount
   * @param {string} description - Description of the transaction
   * @param {string} category - Category of the transaction
   * @param {Date} date - Date of transaction (optional, defaults to current date)
   * @returns {object} The created transaction
   */
  addTransaction(type, amount, description, category, date = new Date()) {
    if (!['income', 'expense'].includes(type)) {
      throw new Error('Transaction type must be either "income" or "expense"');
    }

    if (typeof amount !== 'number' || amount <= 0) {
      throw new Error('Amount must be a positive number');
    }

    const transaction = {
      id: this.transactionIdCounter++,
      type,
      amount,
      description,
      category,
      date: date instanceof Date ? date : new Date(date),
      timestamp: new Date()
    };

    this.transactions.push(transaction);
    
    // Update balance
    if (type === 'income') {
      this.balance += amount;
    } else {
      this.balance -= amount;
    }

    return transaction;
  }

  /**
   * Get all transactions
   * @returns {Array} Array of all transactions
   */
  getTransactions() {
    return [...this.transactions]; // Return a copy to prevent external modification
  }

  /**
   * Get current balance
   * @returns {number} Current balance
   */
  getBalance() {
    return this.balance;
  }

  /**
   * Get transactions filtered by category
   * @param {string} category - Category to filter by
   * @returns {Array} Array of transactions in the specified category
   */
  getTransactionsByCategory(category) {
    return this.transactions.filter(transaction => transaction.category === category);
  }

  /**
   * Get transactions filtered by date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Array} Array of transactions within the date range
   */
  getTransactionsByDateRange(startDate, endDate) {
    return this.transactions.filter(transaction => 
      transaction.date >= startDate && transaction.date <= endDate
    );
  }

  /**
   * Get total income
   * @returns {number} Total income
   */
  getTotalIncome() {
    return this.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, transaction) => sum + transaction.amount, 0);
  }

  /**
   * Get total expenses
   * @returns {number} Total expenses
   */
  getTotalExpenses() {
    return this.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, transaction) => sum + transaction.amount, 0);
  }

  /**
   * Get transactions summary by category
   * @returns {object} Summary of transactions grouped by category
   */
  getSummaryByCategory() {
    const summary = {};
    
    this.transactions.forEach(transaction => {
      if (!summary[transaction.category]) {
        summary[transaction.category] = {
          income: 0,
          expense: 0,
          net: 0
        };
      }
      
      if (transaction.type === 'income') {
        summary[transaction.category].income += transaction.amount;
      } else {
        summary[transaction.category].expense += transaction.amount;
      }
      
      summary[transaction.category].net = 
        summary[transaction.category].income - summary[transaction.category].expense;
    });
    
    return summary;
  }

  /**
   * Delete a transaction by ID
   * @param {number} id - Transaction ID to delete
   * @returns {boolean} True if transaction was deleted, false if not found
   */
  deleteTransaction(id) {
    const index = this.transactions.findIndex(transaction => transaction.id === id);
    
    if (index === -1) {
      return false;
    }
    
    const transaction = this.transactions[index];
    
    // Adjust balance
    if (transaction.type === 'income') {
      this.balance -= transaction.amount;
    } else {
      this.balance += transaction.amount;
    }
    
    // Remove transaction
    this.transactions.splice(index, 1);
    return true;
  }

  /**
   * Edit an existing transaction
   * @param {number} id - Transaction ID to edit
   * @param {object} updates - Object containing fields to update
   * @returns {object|null} Updated transaction or null if not found
   */
  editTransaction(id, updates) {
    const transaction = this.transactions.find(t => t.id === id);
    
    if (!transaction) {
      return null;
    }
    
    // Store old values for balance adjustment
    const oldType = transaction.type;
    const oldAmount = transaction.amount;
    
    // Apply updates
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'timestamp') { // Prevent changing ID and timestamp
        transaction[key] = updates[key];
      }
    });
    
    // Adjust balance if type or amount changed
    if (oldType !== transaction.type || oldAmount !== transaction.amount) {
      // Reverse the old transaction
      if (oldType === 'income') {
        this.balance -= oldAmount;
      } else {
        this.balance += oldAmount;
      }
      
      // Apply the new transaction
      if (transaction.type === 'income') {
        this.balance += transaction.amount;
      } else {
        this.balance -= transaction.amount;
      }
    }
    
    return transaction;
  }

  /**
   * Reset the ledger
   */
  reset() {
    this.transactions = [];
    this.balance = 0;
    this.transactionIdCounter = 1;
  }

  /**
   * Export ledger data
   * @returns {object} Ledger data
   */
  exportData() {
    return {
      transactions: this.transactions.map(t => ({
        ...t,
        date: t.date.toISOString(),
        timestamp: t.timestamp.toISOString()
      })),
      balance: this.balance,
      transactionIdCounter: this.transactionIdCounter
    };
  }

  /**
   * Import ledger data
   * @param {object} data - Ledger data to import
   */
  importData(data) {
    this.reset();
    
    if (data.transactions) {
      data.transactions.forEach(t => {
        this.addTransaction(
          t.type,
          t.amount,
          t.description,
          t.category,
          new Date(t.date)
        );
      });
      
      // Adjust counter to avoid ID conflicts
      this.transactionIdCounter = data.transactionIdCounter || this.transactions.length + 1;
    }
    
    this.balance = data.balance || 0;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Ledger;
} else if (typeof window !== 'undefined') {
  window.Ledger = Ledger;
}