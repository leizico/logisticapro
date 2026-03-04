import React from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';

export const MapZoomControls = ({ map }: { map: any }) => {
  if (!map) return null;
  return (
    <div className="absolute top-4 right-4 z-[1001] flex flex-col space-y-2">
      <button onClick={() => map.zoomIn()} className="bg-white text-brand-700 p-2 rounded-lg shadow-md hover:bg-brand-50 transition">
        <ZoomIn className="w-5 h-5" />
      </button>
      <button onClick={() => map.zoomOut()} className="bg-white text-brand-700 p-2 rounded-lg shadow-md hover:bg-brand-50 transition">
        <ZoomOut className="w-5 h-5" />
      </button>
    </div>
  );
};
