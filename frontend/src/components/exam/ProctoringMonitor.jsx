import { useEffect, useRef, useState } from "react";
import Badge from "../ui/Badge";

function estimateSkinRatio(canvas, video) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return 0;
  canvas.width = 160;
  canvas.height = 120;
  ctx.drawImage(video, 0, 0, 160, 120);
  const { data } = ctx.getImageData(0, 0, 160, 120);
  let skinPixels = 0;
  const total = data.length / 4;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (
      r > 95 &&
      g > 40 &&
      b > 20 &&
      Math.max(r, g, b) - Math.min(r, g, b) > 15 &&
      Math.abs(r - g) > 15 &&
      r > g &&
      r > b
    ) {
      skinPixels += 1;
    }
  }
  return skinPixels / total;
}

export default function ProctoringMonitor({ active = true, onWarning }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const onWarningRef = useRef(onWarning);

  useEffect(() => {
    onWarningRef.current = onWarning;
  }, [onWarning]);

  const [cameraState, setCameraState] = useState("starting");
  const [statusLabel, setStatusLabel] = useState("Starting AI camera...");
  const [detectorMode, setDetectorMode] = useState("checking");

  useEffect(() => {
    if (!active) return;
    let stream = null;
    let intervalId = null;
    let cancelled = false;
    let lastWarnAt = 0;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState("error");
        setStatusLabel("Camera API not supported in this browser");
        onWarningRef.current?.("Camera unavailable");
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraState("ready");

        const hasFaceDetector = "FaceDetector" in window;
        setDetectorMode(hasFaceDetector ? "AI FaceDetector" : "AI Vision Fallback");
        const detector = hasFaceDetector
          ? new window.FaceDetector({ fastMode: true, maxDetectedFaces: 4 })
          : null;

        intervalId = setInterval(async () => {
          const video = videoRef.current;
          if (!video || video.readyState < 2) return;

          const now = Date.now();
          try {
            if (detector) {
              const faces = await detector.detect(video);
              if (faces.length === 0) {
                setStatusLabel("No face detected");
                if (now - lastWarnAt > 8000) {
                  lastWarnAt = now;
                  onWarningRef.current?.("No face detected in camera");
                }
              } else if (faces.length > 1) {
                setStatusLabel(`Multiple faces (${faces.length}) detected`);
                if (now - lastWarnAt > 8000) {
                  lastWarnAt = now;
                  onWarningRef.current?.(`Multiple faces detected (${faces.length})`);
                }
              } else {
                setStatusLabel("Verified (1 face)");
              }
            } else if (canvasRef.current) {
              const ratio = estimateSkinRatio(canvasRef.current, video);
              if (ratio < 0.03) {
                setStatusLabel("Face not visible");
                if (now - lastWarnAt > 8000) {
                  lastWarnAt = now;
                  onWarningRef.current?.("Face not visible in camera");
                }
              } else {
                setStatusLabel("Camera active");
              }
            }
          } catch {
            // Skip transient frame errors
          }
        }, 2500);
      } catch {
        if (!cancelled) {
          setCameraState("error");
          setStatusLabel("Camera permission denied");
          onWarningRef.current?.("Camera permission denied");
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [active]);

  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-slate-50 p-3">
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-navy-900">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="h-full w-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-900">AI Proctoring</span>
          <Badge tone={cameraState === "ready" ? "published" : "draft"}>
            {cameraState === "ready" ? detectorMode : "Camera Off"}
          </Badge>
        </div>
        <p className="truncate text-xs text-slate-600">{statusLabel}</p>
      </div>
    </div>
  );
}
