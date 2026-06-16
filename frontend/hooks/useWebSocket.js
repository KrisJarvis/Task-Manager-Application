import { useEffect, useRef } from 'react';

export function useWebSocket(token, onMessage) {
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    if (!token) return;

    const apiURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const wsURL = `${apiURL.replace(/^http/, 'ws')}/api/ws?token=${token}`;
    
    let socket;
    let reconnectTimer;
    let reconnectAttempts = 0;
    const maxReconnectDelay = 30000;

    function connect() {
      socket = new WebSocket(wsURL);

      socket.onopen = () => {
        console.log('WebSocket connection established');
        reconnectAttempts = 0;
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (onMessageRef.current) {
            onMessageRef.current(data);
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
        }
      };

      socket.onclose = (e) => {
        console.log('WebSocket connection closed:', e.reason);
        // Clean disconnects do not trigger auto-reconnection
        if (e.code === 1000 || e.code === 1008) return;

        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), maxReconnectDelay);
        reconnectAttempts += 1;
        reconnectTimer = setTimeout(() => {
          console.log(`Attempting to reconnect WebSocket... (Attempt ${reconnectAttempts})`);
          connect();
        }, delay);
      };

      socket.onerror = (err) => {
        if (socket.wasClosedIntentionally) return;
        console.error('WebSocket error:', err);
        socket.close();
      };
    }

    connect();

    return () => {
      if (socket) {
        socket.wasClosedIntentionally = true;
        socket.close(1000, 'Component unmounted');
      }
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
    };
  }, [token]);
}
