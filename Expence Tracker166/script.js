class ExpenseTracker {
    constructor() {
        this.transactions = this.loadTransactions();
        this.init();
    }

    init() {
        this.renderTransactions();
        this.updateSummary();
        this.bindEvents();
        this.loadSampleData();
    }

    bindEvents() {
        const form = document.getElementById('transaction-form');
        form.addEventListener('submit', (e) => this.handleSubmit(e));

        const clearBtn = document.getElementById('clear-all');
        clearBtn.addEventListener('click', () => this.clearAllTransactions());

        // Real-time validation
        document.getElementById('description').addEventListener('input', () => this.validateField('description'));
        document.getElementById('amount').addEventListener('input', () => this.validateField('amount'));
    }

    validateField(fieldName) {
        const field = document.getElementById(fieldName);
        const errorElement = document.getElementById(`${fieldName}-error`);
        
        field.classList.remove('error');
        errorElement.textContent = '';

        if (fieldName === 'description' && field.value.trim().length < 3) {
            if (field.value.length > 0) {
                field.classList.add('error');
                errorElement.textContent = 'Description must be at least 3 characters';
            }
            return false;
        }

        if (fieldName === 'amount' && (field.value <= 0 || isNaN(field.value))) {
            if (field.value.length > 0) {
                field.classList.add('error');
                errorElement.textContent = 'Amount must be greater than 0';
            }
            return false;
        }

        return true;
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const description = document.getElementById('description').value.trim();
        const amount = parseFloat(document.getElementById('amount').value);
        const type = document.getElementById('type').value;
        const category = document.getElementById('category').value;

        // Validate all fields
        let isValid = true;
        isValid = this.validateField('description') && isValid;
        isValid = this.validateField('amount') && isValid;

        if (!type || !category) {
            isValid = false;
        }

        if (!isValid || !description || !amount || !type || !category) {
            this.showFormError('Please fill in all fields correctly');
            return;
        }

        const transaction = {
            id: Date.now(),
            description,
            amount: type === 'expense' ? -amount : amount,
            type,
            category,
            date: new Date().toLocaleDateString('en-IN')
        };

        this.addTransaction(transaction);
        this.clearForm();
        this.showSuccess();
    }

    showFormError(message) {
        console.log('Error:', message);
        // In a real app, you could show a toast notification here
    }

    showSuccess() {
        const btn = document.querySelector('.btn');
        const originalText = btn.textContent;
        btn.textContent = '✓ Added Successfully!';
        btn.style.background = '#28a745';
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 1500);
    }

    addTransaction(transaction) {
        this.transactions.unshift(transaction);
        this.saveTransactions();
        this.renderTransactions();
        this.updateSummary();
    }

    deleteTransaction(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.saveTransactions();
        this.renderTransactions();
        this.updateSummary();
    }

    clearAllTransactions() {
        if (this.transactions.length === 0) {
            return;
        }
        
        if (confirm('Are you sure you want to delete all transactions? This action cannot be undone.')) {
            this.transactions = [];
            this.saveTransactions();
            this.renderTransactions();
            this.updateSummary();
        }
    }

    clearForm() {
        document.getElementById('transaction-form').reset();
        // Clear any error states
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
    }

    renderTransactions() {
        const listElement = document.getElementById('transaction-list');
        
        if (this.transactions.length === 0) {
            listElement.innerHTML = `
                <div class="empty-state">
                    <p>No transactions yet. Add your first transaction above!</p>
                </div>
            `;
            return;
        }

        listElement.innerHTML = this.transactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-description">${transaction.description}</div>
                    <div class="transaction-category">${transaction.category} • ${transaction.date}</div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.amount > 0 ? '+' : ''}₹${Math.abs(transaction.amount).toFixed(2)}
                </div>
                <button class="delete-btn" onclick="tracker.deleteTransaction(${transaction.id})">
                    🗑️
                </button>
            </div>
        `).join('');
    }

    updateSummary() {
        const income = this.transactions
            .filter(t => t.amount > 0)
            .reduce((sum, t) => sum + t.amount, 0);

        const expense = this.transactions
            .filter(t => t.amount < 0)
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const balance = income - expense;

        // Update balance
        const balanceElement = document.getElementById('balance');
        balanceElement.textContent = `₹${balance.toFixed(2)}`;
        
        // Update balance color
        balanceElement.classList.remove('positive', 'negative', 'zero');
        if (balance > 0) {
            balanceElement.classList.add('positive');
        } else if (balance < 0) {
            balanceElement.classList.add('negative');
        } else {
            balanceElement.classList.add('zero');
        }

        // Update summary
        document.getElementById('total-income').textContent = `₹${income.toFixed(2)}`;
        document.getElementById('total-expense').textContent = `₹${expense.toFixed(2)}`;
    }

    saveTransactions() {
        // Store transactions in localStorage for persistence
        localStorage.setItem('expenseTracker_transactions', JSON.stringify(this.transactions));
    }

    loadTransactions() {
        // Load transactions from localStorage
        const stored = localStorage.getItem('expenseTracker_transactions');
        return stored ? JSON.parse(stored) : [];
    }

    loadSampleData() {
        // Add sample data only if no existing data
        if (this.transactions.length === 0) {
            setTimeout(() => {
                const sampleTransactions = [
                    { 
                        id: 1, 
                        description: 'Monthly Salary', 
                        amount: 50000, 
                        type: 'income', 
                        category: 'salary', 
                        date: new Date().toLocaleDateString('en-IN') 
                    },
                    { 
                        id: 2, 
                        description: 'Grocery Shopping', 
                        amount: -2500, 
                        type: 'expense', 
                        category: 'food', 
                        date: new Date().toLocaleDateString('en-IN') 
                    },
                    { 
                        id: 3, 
                        description: 'Metro Card Recharge', 
                        amount: -500, 
                        type: 'expense', 
                        category: 'transport', 
                        date: new Date().toLocaleDateString('en-IN') 
                    },
                    { 
                        id: 4, 
                        description: 'Freelance Project', 
                        amount: 15000, 
                        type: 'income', 
                        category: 'freelance', 
                        date: new Date().toLocaleDateString('en-IN') 
                    }
                ];
                
                this.transactions = sampleTransactions;
                this.saveTransactions();
                this.renderTransactions();
                this.updateSummary();
            }, 1000);
        }
    }
}

// Initialize the app when the page loads
let tracker;

document.addEventListener('DOMContentLoaded', () => {
    tracker = new ExpenseTracker();
});

// Utility functions for better organization
const Utils = {
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    },

    formatDate: (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    validateEmail: (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ExpenseTracker, Utils };
}