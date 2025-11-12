import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { deviceAPI } from '../services/api';
import { toast } from 'react-toastify';
import { formatTimeAgo } from '../utils/dateFormatter';
import { Radio, Plus, Edit, Trash2, Search } from 'lucide-react';

const Devices = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchDevices = async () => {
    try {
      const response = await deviceAPI.getAll();
      // response.data.data is the devices array
      const devicesData = response.data.data || response.data.devices || [];
      setDevices(devicesData);
    } catch (error) {
      console.error('Error fetching devices:', error);
      toast.error('Failed to load devices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const filteredDevices = devices.filter((device) => {
    const query = searchQuery.toLowerCase();
    return (
      device.imei.toLowerCase().includes(query) ||
      (device.name && device.name.toLowerCase().includes(query)) ||
      (device.model && device.model.toLowerCase().includes(query))
    );
  });

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner fullScreen />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Devices</h1>
            <p className="text-gray-600 mt-1">Manage your GPS tracking devices</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Add Device</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by IMEI, name, or model..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        {/* Devices Grid */}
        {filteredDevices.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Radio className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No devices found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery ? 'Try adjusting your search' : 'Get started by adding your first device'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>Add Device</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDevices.map((device) => (
              <div key={device._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                        <Radio className="w-6 h-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {device.name || 'Unnamed Device'}
                        </h3>
                        <p className="text-sm text-gray-500">{device.model || 'N/A'}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        device.connectionStatus === 'online'
                          ? 'bg-green-100 text-green-800'
                          : device.connectionStatus === 'offline'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {device.connectionStatus}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">IMEI:</span>
                      <span className="font-medium text-gray-900">{device.imei}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Status:</span>
                      <span className="font-medium text-gray-900">
                        {device.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {device.lastConnection && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Last Seen:</span>
                        <span className="font-medium text-gray-900">
                          {formatTimeAgo(device.lastConnection)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-2 pt-4 border-t">
                    <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors">
                      <Edit className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-700">Edit</span>
                    </button>
                    <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 border border-red-300 hover:bg-red-50 text-red-600 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                      <span className="text-sm">Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Devices;
