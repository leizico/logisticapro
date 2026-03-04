import React, { useState, useRef, useEffect } from 'react';
import { Notification } from '../types';
import { Bell } from 'lucide-react';

export const NotificationBell = ({ notifications, onNotificationClick, onMarkAllRead }: { notifications: Notification[], onNotificationClick: (notif: Notification) => void, onMarkAllRead: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [bellRef]);

  const handleBellClick = () => {
    setIsOpen(!isOpen);
    if (!isOpen && unreadCount > 0) {
      setTimeout(() => onMarkAllRead(), 1000); // Mark read after a short delay
    }
  };

  return (
    <div className="relative" ref={bellRef}>
      <button onClick={handleBellClick} className="relative p-2 rounded-full text-slate-500 hover:bg-brand-50 hover:text-brand-600">
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
        )}
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-30">
          <div className="p-3 font-bold text-brand-900 border-b">Notificações</div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">Nenhuma notificação.</p>
            ) : (
              notifications.map(notif => (
                <div key={notif.id} onClick={() => { onNotificationClick(notif); setIsOpen(false); }} className={`p-3 border-b border-slate-100 hover:bg-brand-50 cursor-pointer ${!notif.read ? 'bg-brand-50' : ''} `}>
                  <p className="text-sm font-bold text-brand-800">{notif.title || 'Notificação'}</p>
                  <p className="text-sm text-slate-600 mt-0.5">{notif.message}</p>
                  {(notif.driverName || notif.customerName) && (
                    <p className="text-xs text-slate-500 mt-1">
                      {notif.driverName || 'Motorista'} {notif.customerName ? `@ ${notif.customerName}` : ''}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">{new Date(notif.timestamp).toLocaleString()}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
