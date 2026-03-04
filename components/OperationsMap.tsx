import React, { useRef, useState, useEffect } from 'react';
import { Task, TaskStatus } from '../types';
import { Loader2, Navigation, LocateFixed, AlertTriangle, Globe, X } from 'lucide-react';
import { MapZoomControls } from './MapZoomControls';

declare const L: any;

export const OperationsMap = ({ tasks, onTaskSelect }: { tasks: Task[], onTaskSelect: (task: Task) => void }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const routingControl = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [showRoute, setShowRoute] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [leafletReady, setLeafletReady] = useState<boolean>(typeof (window as any).L !== 'undefined');

  useEffect(() => {
    if (leafletReady) return;
    const cssLeaflet = document.createElement('link');
    cssLeaflet.rel = 'stylesheet';
    cssLeaflet.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(cssLeaflet);

    const cssRouting = document.createElement('link');
    cssRouting.rel = 'stylesheet';
    cssRouting.href = 'https://unpkg.com/leaflet-routing-machine@3.2.12/dist/leaflet-routing-machine.css';
    document.head.appendChild(cssRouting);

    const scriptLeaflet = document.createElement('script');
    scriptLeaflet.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    scriptLeaflet.onload = () => {
      const scriptRouting = document.createElement('script');
      scriptRouting.src = 'https://unpkg.com/leaflet-routing-machine@3.2.12/dist/leaflet-routing-machine.js';
      scriptRouting.onload = () => setLeafletReady(true);
      document.body.appendChild(scriptRouting);
    };
    document.body.appendChild(scriptLeaflet);

    return () => {
      cssLeaflet.remove();
      cssRouting.remove();
      scriptLeaflet.remove();
    };
  }, [leafletReady]);

  const getMarkerColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PENDING: return '#64748b';
      case TaskStatus.IN_PROGRESS: return '#d97706'; // Brand accent or similar
      case TaskStatus.COMPLETED: return '#16a34a';
      case TaskStatus.FAILED: return '#ef4444';
      default: return '#64748b';
    }
  };

  // Get user's current location (Live Tracking)
  useEffect(() => {
    if (navigator.geolocation) {
      setIsLocating(true);
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsLocating(false);
        },
        () => {
          setIsLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  useEffect(() => {
    if (!mapRef.current || !leafletReady) return;

    const validTasks = tasks.filter(t => t.address.lat && t.address.lng && t.status !== TaskStatus.COMPLETED);
    const pendingTasks = validTasks.filter(t => t.status === TaskStatus.PENDING || t.status === TaskStatus.IN_PROGRESS);

    if (!leafletMap.current) {
      const initialLat = userLocation?.lat || validTasks[0]?.address.lat || -23.550520;
      const initialLng = userLocation?.lng || validTasks[0]?.address.lng || -46.633308;

      leafletMap.current = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: true
      }).setView([initialLat, initialLng], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19
      }).addTo(leafletMap.current);
    }

    // Clear existing markers and routes
    leafletMap.current.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) {
        leafletMap.current.removeLayer(layer);
      }
    });

    // Remove previous routing control
    if (routingControl.current) {
      leafletMap.current.removeControl(routingControl.current);
      routingControl.current = null;
    }

    const markers: any[] = [];

    // Add user location marker
    if (userLocation) {
      const userIconHtml = `
        <div style="position: relative;">
          <div style="width: 20px; height: 20px; background-color: #D4AF37; border-radius: 50%; border: 4px solid white; box-shadow: 0 0 10px rgba(212, 175, 55, 0.6), 0 0 0 8px rgba(212, 175, 55, 0.2); animation: pulse 2s infinite;"></div>
        </div>
      `;
      const userIcon = L.divIcon({
        className: 'user-location-marker',
        html: userIconHtml,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon, zIndexOffset: 1000 })
        .bindPopup('<div style="text-align: center; font-weight: bold; color: #D4AF37;">📍 Sua Localização</div>');
      userMarker.addTo(leafletMap.current);
      markers.push(userMarker);
    }

    // Sort tasks by routeOrder
    const sortedTasks = [...validTasks].sort((a, b) => (a.routeOrder || 0) - (b.routeOrder || 0));
    const sortedPendingTasks = sortedTasks.filter(t => t.status === TaskStatus.PENDING || t.status === TaskStatus.IN_PROGRESS);

    // Add task markers
    sortedTasks.forEach((task) => {
      if (task.address.lat && task.address.lng) {
        const color = getMarkerColor(task.status);
        const statusLabels = {
          [TaskStatus.PENDING]: 'Pendente',
          [TaskStatus.IN_PROGRESS]: 'Em Andamento',
          [TaskStatus.COMPLETED]: 'Concluída',
          [TaskStatus.PARTIAL]: 'Parcial',
          [TaskStatus.FAILED]: 'Falha'
        };

        const iconHtml = `
          <div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px; cursor: pointer; position: relative;">
            ${task.routeOrder || ''}
            ${task.priority === 'ALTA' ? '<span style="position: absolute; top: -2px; right: -2px; width: 12px; height: 12px; background: #ef4444; border: 2px solid white; border-radius: 50%;" title="Prioridade Alta"></span>' : ''}
          </div>
        `;

        const customIcon = L.divIcon({
          className: 'custom-map-marker',
          html: iconHtml,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const popupContent = `
          <div style="min-width: 220px; font-family: system-ui, sans-serif;">
            <div style="font-weight: bold; font-size: 14px; color: #1e293b; margin-bottom: 8px; border-bottom: 2px solid ${color}; padding-bottom: 6px;">
              ${task.routeOrder ? `#${task.routeOrder} - ` : ''}${task.customerName}
            </div>
            <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">
              <strong>Status:</strong> <span style="color: ${color}; font-weight: 600;">${statusLabels[task.status]}</span>
            </div>
            <div style="font-size: 12px; color: #64748b; margin-bottom: 4px;">
              <strong>NFe:</strong> ${task.nfeNumber || 'N/A'}
            </div>
            <div style="font-size: 11px; color: #64748b; margin-bottom: 8px;">
              📍 ${task.address.street}, ${task.address.number}<br/>
              ${task.address.neighborhood} - ${task.address.city}/${task.address.state}
            </div>
            ${task.driverName ? `
              <div style="font-size: 11px; background: #f1f5f9; padding: 4px 8px; border-radius: 4px; margin-bottom: 8px;">
                <strong>Motorista:</strong> ${task.driverName}
              </div>
            ` : ''}
            <div style="display: flex; gap: 6px; margin-top: 8px;">
              <button 
                onclick="(function(){
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        const url = 'https://www.google.com/maps/dir/' + pos.coords.latitude + ',' + pos.coords.longitude + '/${task.address.lat},${task.address.lng}';
                        window.open(url, '_blank');
                      },
                      () => {
                        const url = 'https://www.google.com/maps/dir/?api=1&destination=${task.address.lat},${task.address.lng}';
                        window.open(url, '_blank');
                      }
                    );
                  } else {
                    const url = 'https://www.google.com/maps/dir/?api=1&destination=${task.address.lat},${task.address.lng}';
                    window.open(url, '_blank');
                  }
                })()"
                style="flex: 1; background: #10b981; color: white; border: none; padding: 6px 12px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;"
                onmouseover="this.style.background='#059669'"
                onmouseout="this.style.background='#10b981'"
              >
                🗺️ Navegar
              </button>
            </div>
          </div>
        `;

        const marker = L.marker([task.address.lat, task.address.lng], { icon: customIcon })
          .bindPopup(popupContent, { maxWidth: 300 });

        marker.addTo(leafletMap.current);
        markers.push(marker);
      }
    });

    // Create route if user location is available and route is enabled
    // STRICTLY FOLLOW ROUTE ORDER
    if (userLocation && showRoute && sortedPendingTasks.length > 0 && (window as any).L.Routing) {
      const waypoints = [
        L.latLng(userLocation.lat, userLocation.lng),
        ...sortedPendingTasks.map(task => L.latLng(task.address.lat!, task.address.lng!))
      ];

      routingControl.current = (window as any).L.Routing.control({
        waypoints: waypoints,
        routeWhileDragging: false,
        addWaypoints: false,
        draggableWaypoints: false,
        fitSelectedRoutes: true,
        showAlternatives: false,
        lineOptions: {
          styles: [{
            color: '#002855', // Brand Navy
            opacity: 0.8,
            weight: 5
          }],
          extendToWaypoints: true,
          missingRouteTolerance: 0
        },
        createMarker: () => null, // Don't create default markers
        router: (window as any).L.Routing.osrmv1({
          serviceUrl: 'https://router.project-osrm.org/route/v1'
        }),
        show: false, // Hide the itinerary panel
        collapsible: false
      }).addTo(leafletMap.current);

      // Custom route summary panel
      routingControl.current.on('routesfound', function (e: any) {
        const routes = e.routes;
        const summary = routes[0].summary;
        const distance = (summary.totalDistance / 1000).toFixed(1);
        const time = Math.round(summary.totalTime / 60);

        const summaryDiv = document.createElement('div');
        summaryDiv.className = 'route-summary';
        summaryDiv.innerHTML = `
          <div style="position: absolute; top: 16px; left: 50%; transform: translateX(-50%); background: white; padding: 12px 20px; border-radius: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 1000; display: flex; align-items: center; gap: 16px; font-size: 13px; font-weight: 600;">
            <div style="color: #002855;">🚗 ${distance} km</div>
            <div style="color: #64748b;">⏱️ ~${time} min</div>
            <div style="color: #16a34a;">📦 ${sortedPendingTasks.length} paradas</div>
          </div>
        `;
        mapRef.current?.appendChild(summaryDiv);
      });
    }

    // Fit bounds to show all markers
    if (markers.length > 0) {
      const group = L.featureGroup(markers);
      leafletMap.current.fitBounds(group.getBounds(), { padding: [80, 80], maxZoom: 15 });
    }

    setTimeout(() => leafletMap.current?.invalidateSize(), 100);

    const handleTaskSelectEvent = (e: any) => {
      const taskId = e.detail;
      const task = tasks.find(t => t.id === taskId);
      if (task) onTaskSelect(task);
    };

    window.addEventListener('taskSelect', handleTaskSelectEvent);
    return () => {
      window.removeEventListener('taskSelect', handleTaskSelectEvent);
      if (routingControl.current && leafletMap.current) {
        leafletMap.current.removeControl(routingControl.current);
      }
    };

  }, [tasks, onTaskSelect, userLocation, showRoute]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full z-0" />
      <MapZoomControls map={leafletMap.current} />
      {!leafletReady && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white/90 rounded-lg px-4 py-3 shadow-md flex items-center gap-2 text-slate-700">
            <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
            <span>Carregando mapa...</span>
          </div>
        </div>
      )}

      {/* Controls overlay */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        {isLocating && (
          <div className="bg-white px-4 py-2 rounded-lg shadow-md text-sm flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
            <span>Localizando...</span>
          </div>
        )}

        {userLocation && (
          <>
            <button
              onClick={() => setShowRoute(!showRoute)}
              className={`px-4 py-2 rounded-lg shadow-md text-sm font-bold flex items-center gap-2 transition-colors ${showRoute
                ? 'bg-brand-600 text-white hover:bg-brand-700'
                : 'bg-white text-slate-700 hover:bg-brand-50'
                } `}
              >
              <Navigation className="w-4 h-4" />
              {showRoute ? 'Rota Ativa' : 'Mostrar Rota'}
            </button>

            <button
              onClick={() => {
                if (leafletMap.current && userLocation) {
                  leafletMap.current.setView([userLocation.lat, userLocation.lng], 15, {
                    animate: true,
                    duration: 1
                  });
                }
              }}
              className="bg-white hover:bg-brand-50 text-slate-700 px-4 py-2 rounded-lg shadow-md text-sm font-bold flex items-center gap-2"
            >
              <LocateFixed className="w-4 h-4" />
              Minha Localização
            </button>
          </>
        )}
      </div>

      {/* Warning for tasks without GPS */}
      {tasks.filter(t => !t.address.lat || !t.address.lng).length > 0 && (
        <div className="absolute bottom-4 left-4 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 rounded-lg shadow-md text-sm max-w-xs">
          <AlertTriangle className="w-4 h-4 inline mr-2" />
          {tasks.filter(t => !t.address.lat || !t.address.lng).length} tarefa(s) sem coordenadas GPS
        </div>
      )}

      {/* CSS for pulse animation */}
      <style>{`
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
        .leaflet-routing-container { display: none !important; }
`}</style>
    </div>
  );
};

export const FullScreenOperationsMapModal = ({ tasks, onTaskSelect, onClose }: { tasks: Task[], onTaskSelect: (task: Task) => void, onClose: () => void }) => {
  return (
    <div className="fixed inset-0 bg-white z-[60] flex flex-col">
      <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Globe className="w-6 h-6 text-brand-400" />
          <h2 className="font-bold text-lg">Mapa de Operações - Tela Cheia</h2>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded-full transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>
      <div className="flex-1 relative">
        <OperationsMap tasks={tasks} onTaskSelect={onTaskSelect} />
      </div>
    </div>
  );
};
