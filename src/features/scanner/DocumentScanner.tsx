import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Sliders,
  Sparkles,
  Download,
  FileText,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useDocumentStore } from '../../stores/documentStore';
import { useUserStore } from '../../stores/userStore';
import { convertImagesToPdf } from '../../services/pdfEngine';
import { DisclaimerBanner } from '../../components/layout/DisclaimerBanner';

interface ScannedPage {
  id: string;
  dataUrl: string;
  filter: 'color' | 'grayscale' | 'bw';
}

export const DocumentScanner: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [scannedPages, setScannedPages] = useState<ScannedPage[]>([]);
  const [activeFilter, setActiveFilter] = useState<'color' | 'grayscale' | 'bw'>('bw');
  const [isCompiling, setIsCompiling] = useState(false);

  const { addDocument } = useWorkspaceStore();
  const { loadDocument } = useDocumentStore();
  const { setCurrentView, addToast } = useUserStore();

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err) {
      console.warn('Camera access error:', err);
      addToast({
        type: 'warning',
        title: 'Camera unavailable',
        message: 'Could not access camera hardware. You can upload photos directly from your device.',
      });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 800;
    canvas.height = video.videoHeight || 1000;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    applyFilterToCanvas(ctx, canvas.width, canvas.height, activeFilter);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setScannedPages((prev) => [
      ...prev,
      { id: `page-${Date.now()}`, dataUrl, filter: activeFilter },
    ]);

    addToast({
      type: 'success',
      title: 'Page Scanned',
      message: `Captured Page ${scannedPages.length + 1}`,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setScannedPages((prev) => [
            ...prev,
            { id: `page-${Date.now()}-${Math.random()}`, dataUrl: ev.target!.result as string, filter: activeFilter },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const applyFilterToCanvas = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    filter: 'color' | 'grayscale' | 'bw'
  ) => {
    if (filter === 'color') return;
    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;

    for (let i = 0; i < d.length; i += 4) {
      const avg = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (filter === 'grayscale') {
        d[i] = avg;
        d[i + 1] = avg;
        d[i + 2] = avg;
      } else if (filter === 'bw') {
        const threshold = avg > 140 ? 255 : 0;
        d[i] = threshold;
        d[i + 1] = threshold;
        d[i + 2] = threshold;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  };

  const handleCompileToPdf = async () => {
    if (scannedPages.length === 0) return;
    setIsCompiling(true);

    try {
      const imagesPayload = scannedPages.map((p) => ({
        dataUrl: p.dataUrl,
        width: 595.28,
        height: 841.89,
        type: 'jpg',
      }));

      const pdfBytes = await convertImagesToPdf(imagesPayload);
      const docName = `Camera_Scan_${new Date().toISOString().slice(0, 10)}.pdf`;
      const docId = `scan-${Date.now()}`;

      await addDocument(
        {
          id: docId,
          name: docName,
          sizeBytes: pdfBytes.byteLength,
          pageCount: scannedPages.length,
          tags: ['Camera Scan', 'OCR Ready'],
          category: 'medical',
          isStarred: false,
          isDeleted: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        pdfBytes
      );

      await loadDocument(docId, docName, pdfBytes);
      stopCamera();
      setCurrentView('viewer');

      addToast({
        type: 'success',
        title: 'Scan Compiled Successfully',
        message: `${scannedPages.length} scanned pages combined into PDF.`,
      });
    } catch (err: any) {
      console.error('Failed converting scan to PDF:', err);
      addToast({
        type: 'error',
        title: 'Compilation Failed',
        message: 'Could not compile scan to PDF.',
      });
    } finally {
      setIsCompiling(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20 text-xs">
      <DisclaimerBanner />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="section-title text-brand-600 mb-1">Mobile Scanner</div>
          <h1 className="text-heading font-extrabold text-slate-900">
            Document & Clinical Chart Scanner
          </h1>
          <p className="text-slate-500 mt-1">
            Capture multi-page physical documents with real-time contrast, B&W cleaning, and auto-conversion to PDF.
          </p>
        </div>

        {scannedPages.length > 0 && (
          <button
            onClick={handleCompileToPdf}
            disabled={isCompiling}
            className="btn-primary text-xs px-5 py-2.5 shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>Compile {scannedPages.length} Pages to PDF</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Camera Feed / Live Stage */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4 bg-slate-900 text-white rounded-3xl overflow-hidden relative shadow-2xl min-h-[380px] flex flex-col justify-between">
            {/* Filter Pill Bar */}
            <div className="flex items-center justify-center gap-2 z-10">
              <span className="text-[11px] text-slate-400 font-medium">Filter:</span>
              {(['bw', 'grayscale', 'color'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all ${
                    activeFilter === f
                      ? 'bg-brand-500 text-white shadow-xs'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {f === 'bw' ? 'B&W Text' : f}
                </button>
              ))}
            </div>

            {/* Video Viewport or Idle Canvas */}
            <div className="my-auto relative flex items-center justify-center min-h-[260px] bg-slate-950/80 rounded-2xl overflow-hidden border border-slate-800">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full max-h-[360px] object-cover ${isCameraActive ? 'block' : 'hidden'}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {!isCameraActive && (
                <div className="text-center p-8 space-y-3">
                  <Camera className="w-12 h-12 text-slate-600 mx-auto" />
                  <p className="text-slate-400 text-xs max-w-xs mx-auto">
                    Start live camera feed or upload paper chart photos from your mobile device or desktop.
                  </p>
                  <div className="flex justify-center gap-3 pt-2">
                    <button onClick={startCamera} className="btn-primary text-xs px-4 py-2">
                      Start Camera
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-outline text-xs px-4 py-2 text-slate-800"
                    >
                      Browse Images
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Capture Controls */}
            {isCameraActive && (
              <div className="flex items-center justify-center gap-4 pt-2">
                <button
                  onClick={capturePhoto}
                  className="w-14 h-14 rounded-full border-4 border-white bg-brand-500 hover:bg-brand-400 shadow-xl flex items-center justify-center transition-transform active:scale-95"
                  title="Capture Page"
                >
                  <div className="w-10 h-10 rounded-full bg-white"></div>
                </button>
                <button
                  onClick={stopCamera}
                  className="btn-outline text-xs px-3 py-1.5 text-slate-800"
                >
                  Stop Camera
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Scanned Pages Tray */}
        <div className="space-y-4">
          <div className="card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-brand-600" /> Scanned Tray ({scannedPages.length})
              </h3>
              {scannedPages.length > 0 && (
                <button
                  onClick={() => setScannedPages([])}
                  className="text-rose-600 hover:underline text-[11px]"
                >
                  Clear All
                </button>
              )}
            </div>

            {scannedPages.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2 border-2 border-dashed border-slate-200 rounded-xl">
                <p>No pages scanned yet.</p>
                <p className="text-[10px]">Take photos of patient charts or documents to populate your scan queue.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {scannedPages.map((page, idx) => (
                  <div
                    key={page.id}
                    className="flex items-center justify-between p-2 rounded-xl border border-slate-200 bg-slate-50 gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={page.dataUrl}
                        alt={`Scan ${idx + 1}`}
                        className="w-12 h-14 object-cover rounded-lg border border-slate-300"
                      />
                      <div>
                        <div className="font-bold text-slate-900">Page {idx + 1}</div>
                        <span className="badge badge-teal text-[9px] uppercase">{page.filter}</span>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        setScannedPages((prev) => prev.filter((p) => p.id !== page.id))
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                      title="Remove page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
