import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:8080";

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnecting = false;
    this.connectionPromise = null;
  }

  /**
   * Connect to the Socket.IO server with token authentication
   * Returns existing connection if already connected/connecting
   */
  connect() {
    // Return existing connection promise if connecting
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    // Already connected
    if (this.socket?.connected) {
      return Promise.resolve();
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      const token = localStorage.getItem("token");
      if (!token) {
        this.connectionPromise = null;
        return reject(new Error("No authentication token found"));
      }

      console.log("[SocketService] Connecting to:", SOCKET_URL);

      // Cleanup existing socket
      if (this.socket) {
        this.socket.removeAllListeners();
        this.socket.disconnect();
      }

      this.socket = io(SOCKET_URL, {
        auth: { token },
        // IMPORTANT: Allow polling fallback for Cloud Run
        transports: ["websocket", "polling"],
        upgrade: true,
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
        timeout: 30000,
        path: "/socket.io/",
        forceNew: true,
        autoConnect: false
      });

      const onConnect = () => {
        console.log("[SocketService] Connected! Transport:", this.socket.io.engine.transport.name);
        this.connectionPromise = null;
        resolve();
      };

      const onConnectError = (err) => {
        console.error("[SocketService] Connect error:", err.message);
        this.socket.off("connect", onConnect);
        this.connectionPromise = null;
        reject(err);
      };

      this.socket.once("connect", onConnect);
      this.socket.once("connect_error", onConnectError);

      this.socket.on("disconnect", (reason) => {
        console.warn("[SocketService] Disconnected:", reason);
      });

      this.socket.on("reconnect_attempt", (attempt) => {
        console.log(`[SocketService] Reconnection attempt #${attempt}`);
      });

      this.socket.on("reconnect", () => {
        console.log("[SocketService] Reconnected!");
      });

      // Track transport upgrade
      this.socket.io.engine?.on("upgrade", (transport) => {
        console.log("[SocketService] Upgraded to:", transport.name);
      });

      // Connect
      this.socket.connect();
    });

    return this.connectionPromise;
  }

  /**
   * Disconnect socket
   */
  disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    this.connectionPromise = null;
    console.log("[SocketService] Disconnected manually");
  }

  /**
   * Check if socket is connected
   */
  isConnected() {
    return this.socket?.connected || false;
  }

  /**
   * Get current transport type
   */
  getTransport() {
    return this.socket?.io?.engine?.transport?.name || null;
  }

  /**
   * Emit an event (with connection check)
   */
  emit(event, data) {
    if (!this.socket?.connected) {
      console.warn("[SocketService] Cannot emit - not connected");
      return false;
    }
    this.socket.emit(event, data);
    return true;
  }

  /**
   * Subscribe to an event
   */
  on(event, callback) {
    if (!this.socket) {
      console.warn("[SocketService] Cannot subscribe - no socket");
      return () => {};
    }
    this.socket.on(event, callback);
    return () => this.socket?.off(event, callback);
  }

  /**
   * Unsubscribe from an event
   */
  off(event, callback) {
    this.socket?.off(event, callback);
  }

  /** -------------------
   * Consultation Methods
   * ------------------- */

  async joinConsultation(consultationId) {
    // Ensure connected first
    await this.connect();

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.socket.off("consultation_joined", onJoined);
        this.socket.off("error", onError);
        reject(new Error("Join consultation timeout"));
      }, 15000);

      const onJoined = (data) => {
        clearTimeout(timeout);
        this.socket.off("error", onError);
        resolve(data);
      };

      const onError = (err) => {
        clearTimeout(timeout);
        this.socket.off("consultation_joined", onJoined);
        reject(new Error(err.message || "Error joining consultation"));
      };

      this.socket.once("consultation_joined", onJoined);
      this.socket.once("error", onError);

      this.emit("join_consultation", { consultationId });
    });
  }

  leaveConsultation(consultationId) {
    this.emit("leave_consultation", { consultationId });
  }

  startRecording(consultationId) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.socket.off("recording_started", onStarted);
        reject(new Error("Start recording timeout"));
      }, 10000);

      const onStarted = (data) => {
        clearTimeout(timeout);
        resolve(data);
      };

      this.socket.once("recording_started", onStarted);
      this.emit("start_recording", { consultationId });
    });
  }

  stopRecording(consultationId) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.socket.off("recording_stopped", onStopped);
        reject(new Error("Stop recording timeout"));
      }, 10000);

      const onStopped = (data) => {
        clearTimeout(timeout);
        resolve(data);
      };

      this.socket.once("recording_stopped", onStopped);
      this.emit("stop_recording", { consultationId });
    });
  }

  sendAudioChunk(consultationId, audioData) {
    const chunk = audioData instanceof ArrayBuffer
      ? Array.from(new Uint8Array(audioData))
      : Array.from(audioData);

    this.emit("audio_chunk", {
      consultationId,
      chunk,
      timestamp: Date.now()
    });
  }

  async endConsultation(consultationId) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.socket.off("consultation_complete", onComplete);
        this.socket.off("processing_error", onError);
        reject(new Error("End consultation timeout (2 min)"));
      }, 180000); // 3 min timeout for ML processing

      const onComplete = (data) => {
        clearTimeout(timeout);
        this.socket.off("processing_error", onError);
        resolve(data);
      };

      const onError = (err) => {
        clearTimeout(timeout);
        this.socket.off("consultation_complete", onComplete);
        reject(new Error(err.message || "Error processing consultation"));
      };

      this.socket.once("consultation_complete", onComplete);
      this.socket.once("processing_error", onError);

      this.emit("end_consultation", { consultationId });
    });
  }

  /**
   * Subscribe to processing status updates
   */
  onProcessingStatus(callback) {
    return this.on("processing_status", callback);
  }

  /**
   * Subscribe to live transcript updates
   */
  onLiveTranscript(callback) {
    return this.on("live_transcript", callback);
  }
}

// Export singleton instance
const socketService = new SocketService();
export default socketService;