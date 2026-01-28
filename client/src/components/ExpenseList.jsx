import React, { useState, useEffect, useContext } from 'react';
import { expenseService } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Trash2, Edit2 } from 'lucide-react';

const ExpenseList = ({ month, year, onEdit, refreshKey }) => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await expenseService.getExpenses(month, year);
        setExpenses(response.data);
      } catch (error) {
        console.error('Error fetching expenses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchExpenses();
  }, [month, year, refreshKey]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await expenseService.deleteExpense(id);
        setExpenses(expenses.filter(exp => exp._id !== id));
      } catch (error) {
        console.error('Error deleting expense:', error);
      }
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      Food: 'bg-orange-100 text-orange-800',
      Rent: 'bg-red-100 text-red-800',
      Travel: 'bg-blue-100 text-blue-800',
      Shopping: 'bg-pink-100 text-pink-800',
      Bills: 'bg-gray-100 text-gray-800',
      Entertainment: 'bg-purple-100 text-purple-800',
      Healthcare: 'bg-green-100 text-green-800',
      Education: 'bg-yellow-100 text-yellow-800',
      Others: 'bg-slate-100 text-slate-800',
    };
    return colors[category] || colors.Others;
  };

  if (loading) return <div className="text-center py-8">Loading expenses...</div>;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden animate-slideUp">
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Recent Expenses</h2>
        
        {expenses.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No expenses recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {expenses.map((expense) => (
              <div
                key={expense._id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor(expense.category)}`}>
                      {expense.category}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{expense.description}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {new Date(expense.date).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex items-center space-x-4">
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {user?.currency} {expense.amount.toFixed(2)}
                  </span>
                  <button
                    onClick={() => onEdit(expense)}
                    className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition"
                    title="Edit"
                  >
                    <Edit2 size={18} className="text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleDelete(expense._id)}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition"
                    title="Delete"
                  >
                    <Trash2 size={18} className="text-red-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseList;
