import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import MapView from '../components/MapView';
import LoadingSpinner from '../components/LoadingSpinner';
import { deviceAPI, locationAPI } from '../services/api';
import { toast } from 'react-toastify';
import { formatTimeAgo, getConnectionStatus, getStatusDotColor } from '../utils/dateFormatter';
import { formatSpeed } from '../utils/gpsFormatter';
import { Radio, MapPin, Activity, Clock, Search, RefreshCw } from 'lucide-react';

const Dashboard = () => {
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    online: 0,
    offline: 0,
    unknown: 0,
  });

  const fetchDevicesWithLocations = async () => {
    try {
      const response = await deviceAPI.getAll();
      
      // Handle response structure: response.data.data is the devices array
      let devicesData = [];
      if (response.data.data && Array.isArray(response.data.data)) {
        devicesData = response.data.data;
      } else if (response.data.devices) {
        devicesData = response.data.devices;
      } else if (Array.isArray(response.data)) {
        devicesData = response.data;
      }

      if (!Array.isArray(devicesData)) {
        console.error('Devices data is not an array:', devicesData);
        devicesData = [];
      }

      // Fetch latest location for each device
      const devicesWithLocations = await Promise.all(
        devicesData.map(async (device) => {
          try {
            const locationResponse = await locationAPI.getLatest(device.imei);
            const locationData = locationResponse.data.data?.location || locationResponse.data.location || locationResponse.data;
            return {
              ...device,
              lastLocation: locationData,
            };
          } catch (error) {
            // Device has no location data yet
            return device;
          }
        })
      );

      setDevices(devicesWithLocations);
      calculateStats(devicesWithLocations);
    } catch (error) {
      console.error('Error fetching devices:', error);
      toast.error('Failed to load devices');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateStats = (devicesData) => {
    const stats = {
      total: devicesData.length,
      online: 0,
      offline: 0,
      unknown: 0,
    };

    devicesData.forEach((device) => {
      const status = getConnectionStatus(device.lastConnection);
      stats[status] = (stats[status] || 0) + 1;
    });

    setStats(stats);
  };

  useEffect(() => {
    fetchDevicesWithLocations();

    // Auto-refresh every 7 seconds
    const interval = setInterval(() => {
      fetchDevicesWithLocations();
    }, parseInt(import.meta.env.VITE_REFRESH_INTERVAL) || 7000);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDevicesWithLocations();
  };

  const handleMarkerClick = (device) => {
    setSelectedDevice(device);
  };

  const filteredDevices = devices.filter((device) => {
    const query = searchQuery.toLowerCase();
    return (
      device.imei.toLowerCase().includes(query) ||
      (device.name && device.name.toLowerCase().includes(query))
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
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Real-time GPS tracking overview</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Devices</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Radio className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Online</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{stats.online}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Offline</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{stats.offline}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Unknown</p>
                <p className="text-2xl font-bold text-gray-600 mt-1">{stats.unknown}</p>
              </div>
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Device List */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by IMEI or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
            
            <div className="overflow-y-auto max-h-[600px]">
              {filteredDevices.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Radio className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No devices found</p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredDevices.map((device) => (
                    <div
                      key={device._id}
                      onClick={() => handleMarkerClick(device)}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedDevice?._id === device._id ? 'bg-primary-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <span
                              className={`w-2 h-2 rounded-full ${getStatusDotColor(
                                getConnectionStatus(device.lastConnection)
                              )}`}
                            ></span>
                            <h3 className="font-medium text-gray-900 truncate">
                              {device.name || device.imei}
                            </h3>
                          </div>
                          <p className="text-sm text-gray-600 truncate">IMEI: {device.imei}</p>
                          {device.lastLocation && (
                            <>
                              <p className="text-sm text-gray-500 mt-1">
                                Speed: {formatSpeed(device.lastLocation.speed)}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {formatTimeAgo(device.lastLocation.timestamp)}
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow overflow-hidden" style={{ height: '600px' }}>
            <MapView
              devices={filteredDevices.filter((d) => d.lastLocation)}
              selectedDevice={selectedDevice}
              onMarkerClick={handleMarkerClick}
            />
          </div>
        </div>

        {/* Selected Device Details */}
        {selectedDevice && selectedDevice.lastLocation && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Device Details</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Device Name</p>
                <p className="font-medium text-gray-900">
                  {selectedDevice.name || 'Unnamed Device'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">IMEI</p>
                <p className="font-medium text-gray-900">{selectedDevice.imei}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                    getConnectionStatus(selectedDevice.lastConnection) === 'online'
                      ? 'bg-green-100 text-green-800'
                      : getConnectionStatus(selectedDevice.lastConnection) === 'offline'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {getConnectionStatus(selectedDevice.lastConnection)}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Speed</p>
                <p className="font-medium text-gray-900">
                  {formatSpeed(selectedDevice.lastLocation.speed)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Latitude</p>
                <p className="font-medium text-gray-900">
                  {selectedDevice.lastLocation.latitude.toFixed(6)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Longitude</p>
                <p className="font-medium text-gray-900">
                  {selectedDevice.lastLocation.longitude.toFixed(6)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Update</p>
                <p className="font-medium text-gray-900">
                  {formatTimeAgo(selectedDevice.lastLocation.timestamp)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">GPS Status</p>
                <p className="font-medium text-gray-900">
                  {selectedDevice.lastLocation.gpsStatus || 'N/A'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
