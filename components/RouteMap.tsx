import React, { useEffect, useRef } from 'react';
import { Task, TaskStatus } from '../types';
import { Map, X } from 'lucide-react';
import { MapZoomControls } from './MapZoomControls';

declare const L: any;

export const RouteMap = ({ tasks, currentTaskId }: { tasks: Task[], currentTaskId: string }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || !L) return;

    const validTasks = tasks.filter(t => t.address.lat && t.address.lng);
    const currentTask = tasks.find(t => t.id === currentTaskId);

    const initialLat = currentTask?.address.lat || validTasks[0]?.address.lat || -23.550520;
    const initialLng = currentTask?.address.lng || validTasks[0]?.address.lng || -46.633308;

    if (!leafletMap.current) {
      leafletMap.current = L.map(mapRef.current, { zoomControl: false }).setView([initialLat, initialLng], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(leafletMap.current);
    }

    leafletMap.current.eachLayer((layer: any) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        leafletMap.current.removeLayer(layer);
      }
    });

    const latLngs: [number, number][] = [];

    // Create markers
    const markers: any[] = [];

    // Sort tasks by routeOrder for correct line drawing
    const sortedTasks = [...validTasks].sort((a, b) => (a.routeOrder || 0) - (b.routeOrder || 0));

    // Draw route lines (polylines) for each driver
    const driverRoutes: { [key: string]: [number, number][] } = {};

    sortedTasks.forEach(task => {
      if (task.driverId && task.address.lat && task.address.lng) {
        if (!driverRoutes[task.driverId]) driverRoutes[task.driverId] = [];
        driverRoutes[task.driverId].push([task.address.lat, task.address.lng]);
      }
    });

    Object.values(driverRoutes).forEach(latLngs => {
      if (latLngs.length > 1) {
        L.polyline(latLngs, { color: '#3b82f6', weight: 3, opacity: 0.6, dashArray: '5, 10' }).addTo(leafletMap.current);
      }
    });

    sortedTasks.forEach((task) => {
      if (task.address.lat && task.address.lng) {
        let color = '#64748b'; // Default Slate (Pending)
        if (task.status === TaskStatus.COMPLETED) color = '#16a34a'; // Green
        if (task.status === TaskStatus.IN_PROGRESS) color = '#f59e0b'; // Amber
        if (task.status === TaskStatus.FAILED) color = '#ef4444'; // Red

        const iconHtml = `
          <div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px; position: relative;">
            ${task.routeOrder || ''}
            ${task.status === TaskStatus.IN_PROGRESS ? '<span style="position: absolute; top: -2px; right: -2px; width: 10px; height: 10px; background: #f59e0b; border: 2px solid white; border-radius: 50%;"></span>' : ''}
          </div>
        `;

        const customIcon = L.divIcon({
          className: 'custom-map-marker',
          html: iconHtml,
          iconSize: [30, 30], // Adjusted size to match iconHtml
          iconAnchor: [15, 15] // Adjusted anchor to match iconHtml
        });

        const marker = L.marker([task.address.lat, task.address.lng], { icon: customIcon })
          .addTo(leafletMap.current)
          .bindPopup(`<b>${task.routeOrder || ''}. ${task.customerName}</b><br/>${task.address.street}`);

        if (task.id === currentTaskId) {
          marker.openPopup();
        }
      }
    });

    if (latLngs.length > 1) {
      const polyline = L.polyline(latLngs, { color: '#002855', weight: 3, opacity: 0.7, dashArray: '5, 10' }).addTo(leafletMap.current);
      leafletMap.current.fitBounds(polyline.getBounds(), { padding: [30, 30] });
    } else if (latLngs.length === 1) {
      leafletMap.current.setView(latLngs[0], 15);
    }

    setTimeout(() => {
      if (leafletMap.current) {
        leafletMap.current.invalidateSize();
      }
    }, 100);

  }, [tasks, currentTaskId]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full z-0" />
      <MapZoomControls map={leafletMap.current} />
    </div>
  );
};

export const RouteMapModal = ({ tasks, currentTaskId, onClose }: { tasks: Task[], currentTaskId: string, onClose: () => void }) => {
  return (
    <div className="fixed inset-0 bg-black/70 z-[60] flex flex-col">
      <div className="bg-white w-full h-full rounded-none flex flex-col shadow-2xl overflow-hidden">
        <div className="bg-brand-900 text-white p-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Map className="w-6 h-6 text-accent-400" />
            <h2 className="font-bold text-lg">Visualização da Rota Completa</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-brand-800 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 relative">
          <RouteMap tasks={tasks} currentTaskId={currentTaskId} />
        </div>
      </div>
    </div>
  );
};
