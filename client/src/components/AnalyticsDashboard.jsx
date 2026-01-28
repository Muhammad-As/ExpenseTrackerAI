import React, { useState, useEffect, useContext } from 'react';
import { analyticsService } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AnalyticsDashboard = ({ month, year }) => {
  const [monthlyData, setMonthlyData] = useState(null);
  const [yearlyData, setYearlyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const monthResponse = await analyticsService.getMonthlyAnalytics(month, year);
        const yearResponse = await analyticsService.getYearlyAnalytics(year);
        
        setMonthlyData(monthResponse.data);
        setYearlyData(yearResponse.data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [month, year]);

  if (loading) return <div className="text-center py-8">Loading analytics...</div>;

  const categoryData = monthlyData
    ? Object.entries(monthlyData.categoryWiseSpending).map(([category, amount]) => ({
        name: category,
        value: amount,
      }))
    : [];

  const yearlyChartData = yearlyData
    ? Object.entries(yearlyData.monthlyBreakdown).map(([month, amount]) => ({
        month: new Date(0, month - 1).toLocaleString('default', { month: 'short' }),
        amount,
      }))
    : [];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
      {/* Monthly Category Breakdown */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Category Breakdown</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `${user?.currency || 'USD'} ${value.toFixed(2)}`} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Yearly Trend */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Yearly Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={yearlyChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => `${user?.currency || 'USD'} ${value.toFixed(2)}`} />
            <Bar dataKey="amount" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Cards */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Monthly Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Total Spent:</span>
            <span className="font-semibold text-gray-800 dark:text-white">
              {user?.currency} {monthlyData?.totalExpenses.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Monthly Budget:</span>
            <span className="font-semibold text-gray-800 dark:text-white">
              {user?.currency} {monthlyData?.monthlyBudget.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Remaining:</span>
            <span className={`font-semibold ${monthlyData?.remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {user?.currency} {monthlyData?.remainingBudget.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Average Expense:</span>
            <span className="font-semibold text-gray-800 dark:text-white">
              {user?.currency} {monthlyData?.averageExpense}
            </span>
          </div>
        </div>
      </div>

      {/* Yearly Stats */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Yearly Stats</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Total Yearly Spending:</span>
            <span className="font-semibold text-gray-800 dark:text-white">
              {user?.currency} {yearlyData?.totalExpenses.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Average Monthly:</span>
            <span className="font-semibold text-gray-800 dark:text-white">
              {user?.currency} {yearlyData?.averageMonthly}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Total Transactions:</span>
            <span className="font-semibold text-gray-800 dark:text-white">
              {yearlyData?.expenseCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
