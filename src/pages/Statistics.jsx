import React from 'react';
import Layout from '../components/Layout';
import { BarChart3, TrendingUp, Activity, Clock } from 'lucide-react';

const Statistics = () => {
  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Statistics</h1>
          <p className="text-gray-600 mt-1">Analyze your tracking data and insights</p>
        </div>

        {/* Placeholder content */}
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Statistics Coming Soon</h3>
          <p className="text-gray-600">
            This page will display comprehensive analytics and insights about your GPS tracking data.
          </p>
        </div>

        {/* Sample Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Total Distance</h3>
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">0 km</p>
            <p className="text-sm text-gray-500 mt-2">This month</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Active Hours</h3>
              <Clock className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">0 hrs</p>
            <p className="text-sm text-gray-500 mt-2">This month</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Average Speed</h3>
              <Activity className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">0 km/h</p>
            <p className="text-sm text-gray-500 mt-2">This month</p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Statistics;
