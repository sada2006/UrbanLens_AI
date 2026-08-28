'use client';

import React, { useEffect, useState, useRef } from 'react';
import { MapPin, Navigation, Loader2 } from 'lucide-react';

interface MapPickerProps {
  latitude: number;
  longitude: number;
  onLocationSelect: (lat: number, lng: number) => void;
  height?: string;
}

export const MapPicker: React.FC<MapPickerProps> = ({
  latitude,
  longitude,
  onLocationSelect,
  height = '240px',
}) => {
  const [isClient, setIsClient] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [detectedAddress, setDetectedAddress] = useState<string | null>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const containerId = 'map-picker-canvas';

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    let map: any;

    const initMap = async () => {
      const L = (await import('leaflet')).default;
      const container = document.getElementById(containerId);
      if (!container) return;

      if ((container as any)._leaflet_id) return;

      map = L.map(containerId, {
        center: [latitude, longitude],
        zoom: 15,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 19,
      }).addTo(map);

      const pinIcon = L.divIcon({
        html: `
          <div style="
            background-color: #FFE600;
            color: #111111;
            font-weight: 900;
            font-size: 14px;
            padding: 4px 8px;
            border: 2px solid #111111;
            box-shadow: 3px 3px 0px #111111;
            display: flex;
            align-items: center;
            gap: 4px;
            cursor: move;
            transform: translate(-50%, -100%);
          ">
            <span>📍</span>
            <span style="font-size: 10px; font-family: monospace; text-transform: uppercase;">Defect Pin</span>
          </div>
        `,
        className: 'picker-pin',
        iconSize: [80, 30],
        iconAnchor: [40, 30],
      });

      const marker = L.marker([latitude, longitude], {
        icon: pinIcon,
        draggable: true,
      }).addTo(map);

      marker.on('dragend', (event: any) => {
        const position = event.target.getLatLng();
        onLocationSelect(Number(position.lat.toFixed(5)), Number(position.lng.toFixed(5)));
      });

      map.on('click', (e: any) => {
        marker.setLatLng(e.latlng);
        onLocationSelect(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });

      mapRef.current = map;
      markerRef.current = marker;
    };

    initMap();

    return () => {
      if (map) {
        map.remove();
      }
    };
  }, [isClient]);

  // Sync marker position if lat/lng changes from parent
  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([latitude, longitude]);
      mapRef.current.panTo([latitude, longitude]);
    }
  }, [latitude, longitude]);

  const handleUseCurrentGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(5));
        const lng = Number(position.coords.longitude.toFixed(5));
        onLocationSelect(lat, lng);
        if (mapRef.current) {
          mapRef.current.setView([lat, lng], 16);
        }
        try {
          const response = await fetch('/api/geocode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude: lat, longitude: lng }),
          });
          const result = await response.json();
          if (result.success) setDetectedAddress(result.data.address);
        } catch {
          setDetectedAddress(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        }
        setIsLocating(false);
      },
      async (error) => {
        console.warn('GPS location access denied or unavailable, using fallback:', error);
        // Default Guntur demo location
        const lat = 16.3067;
        const lng = 80.4365;
        onLocationSelect(lat, lng);
        setDetectedAddress('Guntur Central, Andhra Pradesh (demo GPS)');
        setIsLocating(false);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="border-2 border-ink-900 shadow-brutal-sm bg-ink-100 overflow-hidden">
      <div className="relative" style={{ height }}>
        {!isClient ? (
          <div className="w-full h-full flex items-center justify-center text-xs font-mono text-ink-500">
          Loading GPS Map Picker...
          </div>
        ) : (
          <div id={containerId} className="w-full h-full z-0" />
        )}
      </div>

      <div className="bg-white border-t-2 border-ink-900 p-2 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <span className="text-ink-700">Click or drag pin to adjust location</span>
          <span className="font-bold text-ink-900">{latitude.toFixed(4)}, {longitude.toFixed(4)}</span>
        </div>
        <button
          type="button"
          onClick={handleUseCurrentGPS}
          disabled={isLocating}
          className="neo-btn bg-white hover:bg-ink-100 text-ink-900 text-xs px-2.5 py-1.5 flex items-center gap-1.5"
        >
          {isLocating ? <Loader2 className="w-3.5 h-3.5 animate-spin text-ink-900" /> : <Navigation className="w-3.5 h-3.5 text-blue-600" />}
          <span className="font-bold">Detect GPS</span>
        </button>
        {detectedAddress && (
          <div className="flex items-start gap-1.5 text-xs font-mono text-ink-900">
            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-red-600" />
            <span><strong>Detected location:</strong> {detectedAddress}</span>
          </div>
        )}
      </div>
    </div>
  );
};
