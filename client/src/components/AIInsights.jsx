import React, { useState, useEffect, useContext } from 'react';
import { aiService } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { AlertCircle, TrendingDown, Lightbulb, BarChart3 } from 'lucide-react';

const AIInsights = () => {
  const [insights, setInsights] = useState({
    summary: null,
    suggestions: null,
    predictions: null,
    alerts: [],
  });
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const [summaryRes, suggestionsRes, predictionsRes, alertsRes] = await Promise.all([
          aiService.getSpendingSummary(),
          aiService.getSuggestions(),
          aiService.getPredictions(),
          aiService.checkAlerts(),
        ]);

        setInsights({
          summary: summaryRes.data.summary,
          suggestions: suggestionsRes.data.suggestions,
          predictions: predictionsRes.data.predictions,
          alerts: alertsRes.data.alerts,
        });
      } catch (error) {
        console.error('Error fetching insights:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, []);

  if (loading) return <div className="text-center py-8">Loading AI insights...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
      {/* Spending Summary */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 p-6 rounded-lg shadow-md">
        <div className="flex items-start space-x-3">
          <div className="p-3 bg-blue-500 text-white rounded-lg">
            <BarChart3 size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Monthly Summary</h3>
            <p className="text-gray-700 dark:text-gray-300 text-sm">{insights.summary}</p>
          </div>
        </div>
      </div>

      {/* Savings Suggestions */}
      <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 p-6 rounded-lg shadow-md">
        <div className="flex items-start space-x-3">
          <div className="p-3 bg-green-500 text-white rounded-lg">
            <Lightbulb size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Cost Savings Tips</h3>
            <p className="text-gray-700 dark:text-gray-300 text-sm">{insights.suggestions}</p>
          </div>
        </div>
      </div>

      {/* Spending Alerts */}
      {insights.alerts.length > 0 && (
        <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900 dark:to-red-800 p-6 rounded-lg shadow-md">
          <div className="flex items-start space-x-3">
            <div className="p-3 bg-red-500 text-white rounded-lg">
              <AlertCircle size={24} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Spending Alerts</h3>
              <div className="space-y-2">
                {insights.alerts.slice(0, 3).map((alert, idx) => (
                  <p key={idx} className="text-sm text-gray-700 dark:text-gray-300">
                    • {alert.message}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Next Month Predictions */}
      <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 p-6 rounded-lg shadow-md">
        <div className="flex items-start space-x-3">
          <div className="p-3 bg-purple-500 text-white rounded-lg">
            <TrendingDown size={24} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">Next Month Prediction</h3>
            <div className="space-y-2 text-sm">
              {Object.entries(insights.predictions)
                .slice(0, 3)
                .map(([category, amount]) => (
                  <div key={category} className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300">{category}:</span>
                    <span className="font-semibold text-gray-800 dark:text-white">
                      {user?.currency} {amount.toFixed(2)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
