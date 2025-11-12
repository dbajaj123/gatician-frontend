import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const createCustomIcon = (status) => {
  const colors = {
    online: '#10b981',
    offline: '#ef4444',
    unknown: '#6b7280',
  };

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${colors[status] || colors.unknown};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">
        <div style="
          width: 12px;
          height: 12px;
          background-color: white;
          border-radius: 50%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

// Component to recenter map
const MapController = ({ center }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);

  return null;
};

const MapView = ({ devices, selectedDevice, onMarkerClick }) => {
  const defaultCenter = [
    parseFloat(import.meta.env.VITE_MAP_DEFAULT_LAT) || 28.6139,
    parseFloat(import.meta.env.VITE_MAP_DEFAULT_LNG) || 77.2090,
  ];
  const defaultZoom = parseInt(import.meta.env.VITE_MAP_DEFAULT_ZOOM) || 13;

  const [center, setCenter] = useState(defaultCenter);

  useEffect(() => {
    if (selectedDevice && selectedDevice.lastLocation) {
      setCenter([
        selectedDevice.lastLocation.latitude,
        selectedDevice.lastLocation.longitude,
      ]);
    } else if (devices.length > 0 && devices[0].lastLocation) {
      setCenter([
        devices[0].lastLocation.latitude,
        devices[0].lastLocation.longitude,
      ]);
    }
  }, [selectedDevice, devices]);

  return (
    <MapContainer
      center={center}
      zoom={defaultZoom}
      style={{ height: '100%', width: '100%' }}
      className="rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapController center={center} />
      
      {devices.map((device) => {
        if (!device.lastLocation) return null;

        return (
          <Marker
            key={device._id}
            position={[
              device.lastLocation.latitude,
              device.lastLocation.longitude,
            ]}
            icon={createCustomIcon(device.connectionStatus)}
            eventHandlers={{
              click: () => onMarkerClick(device),
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-gray-900 mb-1">
                  {device.name || device.imei}
                </h3>
                <p className="text-sm text-gray-600">
                  <strong>IMEI:</strong> {device.imei}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Status:</strong>{' '}
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs ${
                      device.connectionStatus === 'online'
                        ? 'bg-green-100 text-green-800'
                        : device.connectionStatus === 'offline'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {device.connectionStatus}
                  </span>
                </p>
                {device.lastLocation.speed !== undefined && (
                  <p className="text-sm text-gray-600">
                    <strong>Speed:</strong> {(device.lastLocation.speed * 1.852).toFixed(1)} km/h
                  </p>
                )}
                {device.lastLocation.timestamp && (
                  <p className="text-sm text-gray-600">
                    <strong>Last Update:</strong>{' '}
                    {new Date(device.lastLocation.timestamp).toLocaleString()}
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default MapView;
