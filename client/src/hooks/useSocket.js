import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:8080';

export function useSocket() {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [transport, setTransport] = useState(null);
  
  // Track if we should be connected (prevents reconnect after intentional disconnect)
  const shouldConnectRef = useRef(false);
  // Track mount state to prevent state updates after unmount
  const isMountedRef = useRef(true);

  const connect = useCallback((token) => {
    // Prevent duplicate connections
    if (socketRef.current?.connected) {
      console.log('[Socket] Already connected, skipping');
      return;
    }

    if (!token) {
      console.error('[Socket] No token provided');
      setConnectionError('No authentication token');
      return;
    }

    shouldConnectRef.current = true;
    console.log('[Socket] Initiating connection to:', SOCKET_URL);

    // Clean up existing socket if any
    if (socketRef.current) {
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
    }

    const socket = io(SOCKET_URL, {
      auth: { token },
      // IMPORTANT: Allow polling as fallback for Cloud Run
      transports: ['websocket', 'polling'],
      upgrade: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 30000,
      path: '/socket.io/',
      forceNew: true,
      // Don't auto-connect, we'll do it manually
      autoConnect: false
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      if (!isMountedRef.current) return;
      console.log('[Socket] Connected! ID:', socket.id);
      console.log('[Socket] Transport:', socket.io.engine.transport.name);
      setIsConnected(true);
      setConnectionError(null);
      setTransport(socket.io.engine.transport.name);
    });

    socket.io.engine?.on('upgrade', (tp) => {
      if (!isMountedRef.current) return;
      console.log('[Socket] Transport upgraded to:', tp.name);
      setTransport(tp.name);
    });

    socket.on('disconnect', (reason) => {
      if (!isMountedRef.current) return;
      console.log('[Socket] Disconnected:', reason);
      setIsConnected(false);
      setTransport(null);
      
      // Auto-reconnect if we should still be connected
      if (shouldConnectRef.current && reason !== 'io client disconnect') {
        console.log('[Socket] Will attempt to reconnect...');
      }
    });

    socket.on('connect_error', (err) => {
      if (!isMountedRef.current) return;
      console.error('[Socket] Connection error:', err.message);
      setConnectionError(err.message);
      setIsConnected(false);
    });

    socket.on('error', (data) => {
      if (!isMountedRef.current) return;
      console.error('[Socket] Server error:', data);
      setConnectionError(data.message || 'Server error');
    });

    // Now connect
    socket.connect();
  }, []);

  const disconnect = useCallback(() => {
    shouldConnectRef.current = false;
    
    if (socketRef.current) {
      console.log('[Socket] Disconnecting...');
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    
    if (isMountedRef.current) {
      setIsConnected(false);
      setTransport(null);
      setConnectionError(null);
    }
  }, []);

  const emit = useCallback((event, data) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
      return true;
    }
    console.warn('[Socket] Cannot emit - not connected');
    return false;
  }, []);

  const on = useCallback((event, callback) => {
    socketRef.current?.on(event, callback);
  }, []);

  const off = useCallback((event, callback) => {
    socketRef.current?.off(event, callback);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      // Only disconnect if component is truly unmounting (not Strict Mode)
      // We use a small delay to handle Strict Mode double-mount
      const socket = socketRef.current;
      setTimeout(() => {
        if (!isMountedRef.current && socket) {
          console.log('[Socket] Cleanup: disconnecting');
          socket.removeAllListeners();
          socket.disconnect();
        }
      }, 100);
    };
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    connectionError,
    transport,
    connect,
    disconnect,
    emit,
    on,
    off
  };
}

export default useSocket;