"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRotateRight, Camera, FileArrowUp, Picture, Xmark } from "@gravity-ui/icons";

type PhotoCaptureFieldProps = {
  photo: File | null;
  photoPreview: string | null;
  error?: string;
  onChange: (file: File | null) => void;
};

export default function PhotoCaptureField({
  photo,
  photoPreview,
  error,
  onChange,
}: PhotoCaptureFieldProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fallbackInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  const startCamera = useCallback(
    async (mode: "environment" | "user") => {
      setCameraError(null);
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        // Browser does not support live getUserMedia: trigger native mobile camera input
        fallbackInputRef.current?.click();
        return;
      }

      stopStream();
      setCameraStarting(true);
      setCameraOpen(true);

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 960 } },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        stopStream();
        setCameraOpen(false);
        const msg =
          err instanceof Error && err.name === "NotAllowedError"
            ? "Camera permission denied. Allow camera access or choose a file instead."
            : "Could not open camera on this device. You can choose an image file or try device capture.";
        setCameraError(msg);
      } finally {
        setCameraStarting(false);
      }
    },
    [stopStream],
  );

  function closeCamera() {
    stopStream();
    setCameraOpen(false);
  }

  function handleSwitchCamera() {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
    void startCamera(nextMode);
  }

  function handleCapture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const maxWidth = 1080;
    const scale = video.videoWidth > maxWidth ? maxWidth / video.videoWidth : 1;
    const width = Math.round(video.videoWidth * scale);
    const height = Math.round(video.videoHeight * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `student-camera-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        onChange(file);
        closeCamera();
      },
      "image/jpeg",
      0.9,
    );
  }

  return (
    <div className="md:col-span-2 space-y-3">
      {/* Selected Photo Preview Card */}
      <div className="flex flex-col gap-4 rounded-2xl border-2 border-dashed border-black/15 p-4 sm:flex-row sm:items-center">
        {photoPreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoPreview}
            alt="Selected student photo preview"
            className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-1 ring-black/10"
          />
        ) : (
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Picture width={26} height={26} />
          </span>
        )}

        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-medium text-slate-800">
            {photo ? photo.name : "Upload a file or capture with camera"}
          </p>
          <p className="text-slate-500">
            {photo
              ? `${Math.round(photo.size / 1024)} KB`
              : "A clear, front-facing photo works best (JPG, PNG, WEBP up to 2MB)"}
          </p>

          {/* Two Action Options: File Upload + Camera */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label
              htmlFor="student-photo"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#23257A] hover:text-[#23257A]"
            >
              <FileArrowUp width={14} height={14} />
              Choose File
            </label>

            <button
              type="button"
              onClick={() => void startCamera(facingMode)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#23257A] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#191B5C]"
            >
              <Camera width={14} height={14} />
              Take Photo (Camera)
            </button>

            {photo && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Camera Viewfinder */}
      {cameraOpen && (
        <div className="overflow-hidden rounded-2xl border border-[#23257A]/30 bg-slate-950 text-white shadow-lg">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300">
              <Camera width={14} height={14} />
              Live Camera
            </span>
            <button
              type="button"
              onClick={closeCamera}
              aria-label="Close camera"
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <Xmark width={16} height={16} />
            </button>
          </div>

          <div className="relative flex min-h-[240px] items-center justify-center bg-black">
            {cameraStarting && (
              <p className="absolute text-xs text-slate-300">Starting camera...</p>
            )}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="max-h-[360px] w-full object-contain"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-4 py-3">
            <button
              type="button"
              onClick={handleSwitchCamera}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <ArrowRotateRight width={13} height={13} />
              Switch Camera
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeCamera}
                className="rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCapture}
                disabled={cameraStarting}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#23257A] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#31349c] disabled:opacity-50"
              >
                <Camera width={14} height={14} />
                Capture Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden inputs: regular file picker + mobile capture fallback */}
      <input
        id="student-photo"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          onChange(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
      <input
        ref={fallbackInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          onChange(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />

      {(cameraError || error) && (
        <p role="alert" className="text-xs text-red-600">
          {cameraError ?? error}
        </p>
      )}
    </div>
  );
}
