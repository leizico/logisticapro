import React, { useEffect, useRef } from 'react';
import { Task, TaskStatus, DriverLocation } from '../types';
import { Navigation, X } from 'lucide-react';
import { MapZoomControls } from './MapZoomControls';

declare const L: any;

export const DriverLiveMapModal = ({ tasks, driverLocation, onClose }: { tasks: Task[], driverLocation: DriverLocation | null, onClose: () => void }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const isInitialLoad = useRef(true);

  const openGoogleMapsRoute = () => {
    if (!driverLocation) {
      alert("Aguardando sua localização para gerar a rota.");
      return;
    }

    const pendingWaypoints = tasks
      .filter(t => (t.status === TaskStatus.PENDING || t.status === TaskStatus.IN_PROGRESS) && t.address.lat && t.address.lng)
      .map(t => `${t.address.lat},${t.address.lng}`)
      .join('|');

    if (!pendingWaypoints) {
      alert("Não há pontos de entrega pendentes para roteirizar.");
      return;
    }

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${driverLocation.lat},${driverLocation.lng}&destination=${pendingWaypoints}`;
    window.open(googleMapsUrl, '_blank');
  };

  useEffect(() => {
    if (!mapRef.current || !L) return;

    const initialLat = driverLocation?.lat || tasks[0]?.address.lat || -23.55;
    const initialLng = driverLocation?.lng || tasks[0]?.address.lng || -46.63;

    if (!leafletMap.current) {
      leafletMap.current = L.map(mapRef.current, { zoomControl: false }).setView([initialLat, initialLng], 14);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(leafletMap.current);
    }

    leafletMap.current.eachLayer((layer: any) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        leafletMap.current.removeLayer(layer);
      }
    });

    // Filter and SORT tasks by route order to ensure the line follows the optimization
    const pendingTasks = tasks
      .filter(t => (t.status === TaskStatus.PENDING || t.status === TaskStatus.IN_PROGRESS) && t.address.lat && t.address.lng)
      .sort((a, b) => (a.routeOrder || 0) - (b.routeOrder || 0));

    const markers: any[] = [];
    const routePoints: [number, number][] = [];

    // Add driver location as start point if available
    if (driverLocation) {
      routePoints.push([driverLocation.lat, driverLocation.lng]);
    }

    pendingTasks.forEach((task, index) => {
      const iconHtml = `<div style="background-color: #002855; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 10px;">${index + 1}</div>`;
      const customIcon = L.divIcon({ className: 'custom-map-marker', html: iconHtml, iconSize: [24, 24], iconAnchor: [12, 12] });

      const popupContent = `
        <div style="min-width: 200px; font-family: system-ui, sans-serif;">
          <div style="font-weight: bold; margin-bottom: 4px;">${index + 1}. ${task.customerName}</div>
          <div style="font-size: 12px; color: #64748b; margin-bottom: 8px;">${task.address.street}, ${task.address.number}</div>
          <button 
            onclick="
              const url = 'https://www.google.com/maps/dir/?api=1&origin=${driverLocation ? `${driverLocation.lat},${driverLocation.lng}` : ''}&destination=${task.address.lat},${task.address.lng}&travelmode=driving';
              window.open(url, '_blank');
            "
            style="width: 100%; background: #002855; color: white; border: none; padding: 8px; border-radius: 6px; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
             Navegar até aqui
          </button>
        </div>
      `;

      const marker = L.marker([task.address.lat!, task.address.lng!], { icon: customIcon }).bindPopup(popupContent);
      marker.addTo(leafletMap.current);
      markers.push(marker);
      routePoints.push([task.address.lat!, task.address.lng!]);
    });

    // Draw the route line
    if (routePoints.length > 1) {
      const polyline = L.polyline(routePoints, {
        color: '#002855',
        weight: 4,
        opacity: 0.8,
        dashArray: '10, 10',
        lineCap: 'round'
      }).addTo(leafletMap.current);

      // Fit bounds to include the route line
      leafletMap.current.fitBounds(polyline.getBounds(), { padding: [50, 50] });
    }

    if (driverLocation) {
      const driverIconHtml = `
                <div class="relative flex justify-center items-center">
                    <div class="pulsing-dot-ring"></div>
                    <div style="background-color: #D4AF37; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.4);"></div>
                </div>`;
      const driverIcon = L.divIcon({ className: 'driver-location-marker', html: driverIconHtml, iconSize: [16, 16], iconAnchor: [8, 8] });
      const driverMarker = L.marker([driverLocation.lat, driverLocation.lng], { icon: driverIcon, zIndexOffset: 1000 }).bindPopup("Sua localização atual");
      driverMarker.addTo(leafletMap.current);
      markers.push(driverMarker);

      if (!isInitialLoad.current) {
        leafletMap.current.panTo([driverLocation.lat, driverLocation.lng]);
      }
    }

    if (isInitialLoad.current && markers.length > 0) {
      const group = L.featureGroup(markers);
      leafletMap.current.fitBounds(group.getBounds(), { padding: [50, 50] });
      isInitialLoad.current = false;
    }

    setTimeout(() => leafletMap.current?.invalidateSize(), 100);

  }, [tasks, driverLocation]);

  return (
    <div className="fixed inset-0 bg-white z-[60] flex flex-col">
      <div className="bg-brand-900 text-white p-4 flex justify-between items-center">
        <div className="flex items-center space-x-3"><Navigation className="w-6 h-6 text-accent-400" /><h2 className="font-bold text-lg">Mapa de Rota</h2></div>
        <div className="flex items-center space-x-2">
          <button onClick={openGoogleMapsRoute} className="px-3 py-1.5 rounded-md flex items-center text-sm font-bold text-white bg-brand-800 hover:bg-brand-700">
            <Navigation className="w-4 h-4 mr-2" /> Abrir no Google Maps
          </button>
          <button onClick={onClose} className="p-1 hover:bg-brand-800 rounded-full transition-colors"><X className="w-6 h-6" /></button>
        </div>
      </div>
      <div className="flex-1 relative">
        <div ref={mapRef} className="w-full h-full z-0" />
        <MapZoomControls map={leafletMap.current} />
      </div>
    </div>
  );
};
