'use client';

import React, { useEffect, useState } from 'react';
import { Complaint } from '@/types';
import { MapPin, Navigation } from 'lucide-react';

interface IncidentMapProps {
  complaints: Complaint[];
  selectedComplaintId?: string | null;
  onSelectComplaint?: (complaint: Complaint) => void;
  center?: [number, number];
  zoom?: number;
  height?: string;
}

export const IncidentMap: React.FC<IncidentMapProps> = ({
  complaints,
  selectedComplaintId,
  onSelectComplaint,
  center = [16.3067, 80.4365],
  zoom = 13,
  height = '420px',
}) => {
  const [isClient, setIsClient] = useState(false);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const mapContainerId = 'incident-map-container';

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    let map: any;
    let markersLayer: any;

    const initMap = async () => {
      const L = (await import('leaflet')).default;

      const container = document.getElementById(mapContainerId);
      if (!container) return;

      // Clean existing leaflet instance if any
      if ((container as any)._leaflet_id) {
        return;
      }

      map = L.map(mapContainerId, {
        center: center,
        zoom: zoom,
        zoomControl: true,
      });

      // Crisp OpenStreetMap Carto tiles
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 19,
      }).addTo(map);

      markersLayer = L.layerGroup().addTo(map);

      // Add pins for all complaints
      complaints.forEach((c) => {
        const isSelected = selectedComplaintId === c.id;
        const color =
          c.defect_type === 'Waterlogging'
            ? '#3B82F6'
            : c.defect_type === 'Roadside Trash'
            ? '#7C3AED'
            : c.severity === 'HIGH'
            ? '#DC2626'
            : c.severity === 'MEDIUM'
            ? '#F59E0B'
            : '#10B981';

        const markerHtml = `
          <div style="
            background-color: ${color};
            color: #ffffff;
            font-weight: 800;
            font-size: 11px;
            font-family: monospace;
            padding: 3px 6px;
            border: 2px solid #111111;
            box-shadow: ${isSelected ? '0 0 0 3px #FFE600, 3px 3px 0px #111111' : '2px 2px 0px #111111'};
            border-radius: 0px;
            display: flex;
            align-items: center;
            gap: 3px;
            white-space: nowrap;
            cursor: pointer;
            transform: translate(-50%, -50%);
          ">
            <span>${c.defect_type === 'Waterlogging' ? '💧' : c.defect_type === 'Roadside Trash' ? '🗑️' : c.severity === 'HIGH' ? '🔴' : c.severity === 'MEDIUM' ? '🟡' : '🟢'}</span>
            <span>${c.id}</span>
          </div>
        `;

        const icon = L.divIcon({
          html: markerHtml,
          className: 'custom-brutal-marker',
          iconSize: [80, 24],
          iconAnchor: [40, 12],
        });

        const marker = L.marker([c.latitude, c.longitude], { icon }).addTo(markersLayer);

        const popupContent = `
          <div style="font-family: sans-serif; min-width: 180px; padding: 4px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <strong style="font-size: 13px;">${c.id}</strong>
              <span style="font-size: 10px; font-weight: 700; background: ${color}; color: #fff; padding: 1px 4px; border: 1px solid #111;">${c.severity}</span>
            </div>
            <p style="font-size: 11px; color: #333; margin: 0 0 4px 0;">${c.defect_type}</p>
            <p style="font-size: 10px; color: #666; margin: 0 0 6px 0;">${c.address}</p>
            <div style="font-size: 10px; font-weight: 600; color: #111; border-top: 1px solid #ddd; padding-top: 4px;">
              Priority: ${c.priority_score}/100 • Status: ${c.status}
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on('click', () => {
          if (onSelectComplaint) {
            onSelectComplaint(c);
          }
        });
      });

      setMapInstance(map);
    };

    initMap();

    return () => {
      if (map) {
        map.remove();
      }
    };
  }, [isClient, complaints, selectedComplaintId]);

  return (
    <div className="relative border-2 border-ink-900 shadow-brutal bg-ink-100 overflow-hidden" style={{ height }}>
      {!isClient ? (
        <div className="w-full h-full flex items-center justify-center font-mono text-xs text-ink-500">
          Loading Municipal GIS Map Layer...
        </div>
      ) : (
        <div id={mapContainerId} className="w-full h-full z-0" />
      )}

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-white border-2 border-ink-900 p-2 shadow-brutal-sm text-[11px] font-mono flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-red-600 border border-ink-900 inline-block" />
          <span className="font-bold">High Severity</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-amber-500 border border-ink-900 inline-block" />
          <span className="font-bold">Medium</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-emerald-500 border border-ink-900 inline-block" />
          <span className="font-bold">Low</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-blue-500 border border-ink-900 inline-block" />
          <span className="font-bold">Waterlogging</span>
        </div>
      </div>
    </div>
  );
};
