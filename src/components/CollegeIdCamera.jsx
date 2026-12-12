import { useEffect, useRef, useState } from 'react';

export const CollegeIdCamera = ({ captured, onCapture }) => {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  const startCamera = async () => {
    setCameraError('');
    onCapture(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access requires a secure connection and a supported browser.');
      }
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      setStream(cameraStream);
    } catch (error) {
      setCameraError(error.message || 'Unable to access the camera. Check camera permissions.');
    }
  };

  const captureImage = () => {
    const video = videoRef.current;
    if (!video?.videoWidth || !video?.videoHeight) {
      setCameraError('Camera is not ready yet. Please try again.');
      return;
    }

    setCapturing(true);
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      setCameraError('Image capture is unavailable in this browser.');
      setCapturing(false);
      return;
    }
    context.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          onCapture(new File([blob], 'college-id.jpg', { type: 'image/jpeg' }));
          setStream(null);
        } else {
          setCameraError('Could not capture the image. Please try again.');
        }
        setCapturing(false);
      },
      'image/jpeg',
      0.9
    );
  };

  return (
    <div className="rounded-xl border border-white/[0.08] bg-black/30 p-3">
      <p className="text-xs font-semibold text-slate-300 mb-2">College ID camera verification *</p>
      {stream && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full max-h-56 rounded-lg bg-black object-contain"
        />
      )}
      <div className="flex gap-2 mt-2">
        {stream ? (
          <button
            type="button"
            className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
            onClick={captureImage}
            disabled={capturing}
          >
            {capturing ? 'Capturing...' : 'Capture college ID'}
          </button>
        ) : (
          <button
            type="button"
            className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"
            onClick={startCamera}
          >
            {captured ? 'Retake college ID' : 'Start camera'}
          </button>
        )}
      </div>
      {captured && (
        <p className="mt-2 text-xs text-emerald-400">ID captured. OCR will verify the institute and PRN.</p>
      )}
      {cameraError && <p className="mt-2 text-xs text-rose-400">{cameraError}</p>}
      <p className="mt-2 text-[11px] text-slate-500">
        Show the full, readable ID card. The image is checked during sign in and is not stored.
      </p>
    </div>
  );
};
