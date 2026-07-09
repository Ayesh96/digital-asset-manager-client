import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../hooks/use-auth';
import { useDeltaJobsStore } from './use-delta-jobs-store';

export function useWebsocket() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!user) return;

    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = import.meta.env.VITE_SERVER_URL 
      ? import.meta.env.VITE_SERVER_URL.replace(/^http/, 'ws')
      : `${protocol}//${window.location.host}`;
    
    const socket = new WebSocket(host);
    socketRef.current = socket;

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'NOTIFICATION_RECEIVED') {
          // Invalidate notifications query
          queryClient.invalidateQueries({ queryKey: ['/notifications'] });
          queryClient.invalidateQueries({ queryKey: ['/notifications/unread-count'] });

          // Browser Push Notification
          if ("Notification" in window && Notification.permission === "granted") {
            const notif = data.payload;
            new Notification(notif.title, {
              body: notif.message,
              icon: '/logo.svg', // Update with actual app icon path if available
            });
          }
        }
        if (data.type === 'delta_job_update') {
          useDeltaJobsStore.getState().upsertJob(data.job);
        }
      } catch (err) {
        console.error('WS message error:', err);
      }
    };

    socket.onclose = () => {
      console.log('WS connection closed, retrying in 5s...');
      setTimeout(() => {
        if (user) {
          // Simple reconnect logic would go here
        }
      }, 5000);
    };

    return () => {
      socket.close();
    };
  }, [user, queryClient]);

  return socketRef.current;
}
