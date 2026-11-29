import React, { useState, useEffect, useRef } from "react";
import {
  Radio,
  Copy,
  Check,
  Video,
  Mic,
  MicOff,
  VideoOff,
  X,
  Sparkles,
  AlertCircle,
} from "lucide-react";

export default function GoLiveModal({ isOpen, onClose }) {
  const [streamTitle, setStreamTitle] = useState("");
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [micActive, setMicActive] = useState(true);
  const [cameraError, setCameraError] = useState("");

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const streamUrl = "rtmp://live.streamly.io/live";
  const streamKey = "live_sk_89f02c4819e04cb2a7810df6";

  useEffect(() => {
    if (cameraActive) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: micActive })
        .then((mediaStream) => {
          streamRef.current = mediaStream;
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
        })
        .catch((err) => {
          setCameraError("Camera permission denied or camera not found.");
          setCameraActive(false);
        });
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [cameraActive, micActive]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl bg-[#14151B] border border-border/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 to-pink-600 flex items-center justify-center text-white shadow-lg shadow-red-500/30 animate-pulse">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">Streamly Live Studio</h2>
              <p className="text-xs text-muted">Configure RTMP broadcast or start direct webcam stream</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-muted hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Status Pill */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/40 border border-white/5">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">Stream Status:</span>
            <span className="text-xs font-medium text-muted">Ready for OBS / RTMP encoder ingestion</span>
          </div>
          <span className="text-[10px] bg-red-500/20 text-red-400 font-bold px-2 py-0.5 rounded-full border border-red-500/30">
            OFFLINE
          </span>
        </div>

        {/* Camera Preview Area */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-border flex items-center justify-center">
          {cameraActive ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover -scale-x-100"
            />
          ) : (
            <div className="text-center space-y-2 p-6">
              <Radio className="w-12 h-12 text-muted mx-auto opacity-50" />
              <p className="text-sm font-semibold text-white">Broadcaster Preview</p>
              <p className="text-xs text-muted max-w-sm">
                Enable local camera preview or stream from OBS Studio using your stream keys below.
              </p>
            </div>
          )}

          {/* Quick Camera & Mic Toggles */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-black/70 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
            <button
              onClick={() => setCameraActive(!cameraActive)}
              className={`p-2 rounded-full transition ${
                cameraActive ? "bg-accent text-white" : "bg-white/10 text-muted hover:text-white"
              }`}
              title="Toggle Camera"
            >
              {cameraActive ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMicActive(!micActive)}
              className={`p-2 rounded-full transition ${
                micActive ? "bg-accent text-white" : "bg-white/10 text-muted hover:text-white"
              }`}
              title="Toggle Mic"
            >
              {micActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {cameraError && (
          <div className="text-xs text-red-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            <span>{cameraError}</span>
          </div>
        )}

        {/* RTMP Credentials */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">
              Server RTMP URL
            </label>
            <div className="flex items-center gap-2 bg-black/50 border border-border rounded-xl px-3.5 py-2.5">
              <span className="text-xs font-mono text-gray-300 flex-1 truncate">{streamUrl}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(streamUrl);
                  setCopiedUrl(true);
                  setTimeout(() => setCopiedUrl(false), 2000);
                }}
                className="text-xs text-accent hover:text-white flex items-center gap-1 font-semibold"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUrl ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">
              Stream Key (Keep Private)
            </label>
            <div className="flex items-center gap-2 bg-black/50 border border-border rounded-xl px-3.5 py-2.5">
              <span className="text-xs font-mono text-gray-300 flex-1 truncate">••••••••••••••••••••••••</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(streamKey);
                  setCopiedKey(true);
                  setTimeout(() => setCopiedKey(false), 2000);
                }}
                className="text-xs text-accent hover:text-white flex items-center gap-1 font-semibold"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
