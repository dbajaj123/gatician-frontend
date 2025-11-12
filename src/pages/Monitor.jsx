import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import MapView from '../components/MapView';
import LoadingSpinner from '../components/LoadingSpinner';
import { deviceAPI, locationAPI } from '../services/api';
import { toast } from 'react-toastify';
import { formatTimeAgo } from '../utils/dateFormatter';
import { formatSpeed, getCardinalDirection } from '../utils/gpsFormatter';
import { Search, RefreshCw, MapPin, Navigation, Gauge, Compass } from 'lucide-react';

const Monitor = () => {
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchDevicesWithLocations = async () => {
    try {
      const response = await deviceAPI.getAll();
      const devicesData = response.data.data || response.data.devices || [];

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
            return device;
          }
        })
      );

      setDevices(devicesWithLocations);
      
      // If a device is selected, update its data
      if (selectedDevice) {
        const updatedSelected = devicesWithLocations.find(d => d._id === selectedDevice._id);
        if (updatedSelected) {
          setSelectedDevice(updatedSelected);
        }
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
      toast.error('Failed to load devices');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDevicesWithLocations();

    const interval = setInterval(() => {
      fetchDevicesWithLocations();
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDevicesWithLocations();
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
            <h1 className="text-3xl font-bold text-gray-900">Monitor</h1>
            <p className="text-gray-600 mt-1">Real-time device monitoring</p>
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

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search devices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Device List */}
          <div className="lg:col-span-1 space-y-4">
            {filteredDevices.map((device) => (
              <div
                key={device._id}
                onClick={() => setSelectedDevice(device)}
                className={`bg-white rounded-lg shadow p-4 cursor-pointer hover:shadow-md transition-all ${
                  selectedDevice?._id === device._id ? 'ring-2 ring-primary-500' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900 truncate">
                    {device.name || device.imei}
                  </h3>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      device.connectionStatus === 'online'
                        ? 'bg-green-500'
                        : device.connectionStatus === 'offline'
                        ? 'bg-red-500'
                        : 'bg-gray-400'
                    }`}
                  ></span>
                </div>
                <p className="text-xs text-gray-500 mb-1">{device.imei}</p>
                {device.lastLocation && (
                  <div className="text-xs text-gray-600">
                    <p>{formatSpeed(device.lastLocation.speed)}</p>
                    <p className="text-gray-400">{formatTimeAgo(device.lastLocation.timestamp)}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Map and Details */}
          <div className="lg:col-span-3 space-y-6">
            {/* Map */}
            <div className="bg-white rounded-lg shadow overflow-hidden" style={{ height: '500px' }}>
              {selectedDevice ? (
                <MapView
                  devices={[selectedDevice].filter((d) => d.lastLocation)}
                  selectedDevice={selectedDevice}
                  onMarkerClick={setSelectedDevice}
                />
              ) : (
                <div className="h-full flex items-center justify-center bg-gray-50">
                  <div className="text-center">
                    <MapPin className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-600">Select a device to view on map</p>
                  </div>
                </div>
              )}
            </div>

            {/* Device Details */}
            {selectedDevice && selectedDevice.lastLocation && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  {selectedDevice.name || selectedDevice.imei}
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Gauge className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Speed</p>
                      <p className="text-lg font-bold text-gray-900">
                        {formatSpeed(selectedDevice.lastLocation.speed)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Compass className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Direction</p>
                      <p className="text-lg font-bold text-gray-900">
                        {getCardinalDirection(selectedDevice.lastLocation.course)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-purple-50 rounded-lg">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Navigation className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Altitude</p>
                      <p className="text-lg font-bold text-gray-900">
                        {selectedDevice.lastLocation.altitude
                          ? `${selectedDevice.lastLocation.altitude.toFixed(0)} m`
                          : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-orange-50 rounded-lg">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Accuracy</p>
                      <p className="text-lg font-bold text-gray-900">
                        {selectedDevice.lastLocation.accuracy
                          ? `${selectedDevice.lastLocation.accuracy.toFixed(0)} m`
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Latitude</p>
                    <p className="font-medium text-gray-900">
                      {selectedDevice.lastLocation.latitude.toFixed(6)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Longitude</p>
                    <p className="font-medium text-gray-900">
                      {selectedDevice.lastLocation.longitude.toFixed(6)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">GPS Status</p>
                    <p className="font-medium text-gray-900">
                      {selectedDevice.lastLocation.gpsStatus || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Last Update</p>
                    <p className="font-medium text-gray-900">
                      {formatTimeAgo(selectedDevice.lastLocation.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Monitor;
