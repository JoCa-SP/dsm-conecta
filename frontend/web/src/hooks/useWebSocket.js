import { useState, useEffect, useRef } from 'react';

const RECONNECT_DELAY_MS = 3000;

export function useWebSocket(url) {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    let reconnectTimeout;
    let disposed = false;

    const connect = () => {
      const socket = new WebSocket(url);
      wsRef.current = socket;

      socket.onopen = () => {
        if (!disposed) setIsConnected(true);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (!disposed) setLastMessage(data);
        } catch (error) {
          console.error('Erro ao parsear WebSocket:', error);
        }
      };

      socket.onclose = () => {
        if (wsRef.current === socket) wsRef.current = null;
        if (!disposed) {
          setIsConnected(false);
          reconnectTimeout = setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };

      socket.onerror = (error) => {
        console.error('❌ Erro no WebSocket:', error);
        socket.close();
      };
    };

    connect();

    return () => {
      disposed = true;
      clearTimeout(reconnectTimeout);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [url]);

  return { isConnected, lastMessage };
}