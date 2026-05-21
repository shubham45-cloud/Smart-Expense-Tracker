import React, { useState } from 'react';
import { aiService } from '../../services/api';

export default function FileUpload({ onExtractionSuccess }) {
  const [dragActive, setDragActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);

  // Core network processing layer trigger
  const processFileMatrix = async (file) => {
    if (!file) return;
    setScanning(true);
    setError(null);

    try {
      // Dynamic network wrapper invocation mapping parameters cleanly
      const parsedPayload = await aiService.scanReceipt(file);
      onExtractionSuccess(parsedPayload);
    } catch (err) {
      console.error("OCR Analysis pipeline trace failure.", err);
      setError(err.response?.data?.detail || "Network engine failure trace exception.");
    } finally {
      setScanning(false);
    }
  };

  // Drag listeners management handlers blocks
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileMatrix(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full">
      <div 
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 backdrop-blur-md cursor-pointer
          ${dragActive 
            ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_25px_rgba(99,102,241,0.2)] scale-[0.99]' 
            : 'border-slate-800 bg-slate-900/20 hover:border-slate-700 hover:bg-slate-900/40'}`}
      >
        {/* Hidden internal HTML file element linker hook layer */}
        <input 
          type="file" 
          id="receipt-file-input"
          accept="image/png, image/jpeg, image/jpg, image/webp"
          className="hidden" 
          disabled={scanning}
          onChange={(e) => e.target.files?.[0] && processFileMatrix(e.target.files[0])}
        />

        <label htmlFor="receipt-file-input" className="cursor-pointer block w-full h-full">
          {scanning ? (
            <div className="space-y-3 py-4">
              <div className="text-3xl animate-bounce">⚡</div>
              <p className="text-xs font-bold tracking-widest text-indigo-400 uppercase animate-pulse">
                Analyzing document clusters...
              </p>
              <p className="text-[10px] text-slate-500">Mapping multimodal canvas boundaries via model instances.</p>
            </div>
          ) : (
            <div className="py-2">
              <div className="text-3xl mb-3 transform hover:scale-110 transition-all duration-200">📸</div>
              <p className="text-sm font-semibold text-slate-200 tracking-wide">
                Drag & drop your receipt, or <span className="text-indigo-400 underline hover:text-indigo-300">browse</span>
              </p>
              <p className="text-[11px] text-slate-600 mt-1.5">Supports PNG, JPEG, JPG, WEBP formats up to 5MB</p>
            </div>
          )}
        </label>
      </div>

      {/* Exception banner interface system blocks */}
      {error && (
        <div className="mt-3 p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-[11px] font-medium text-rose-400 text-left flex items-center gap-2">
          <span>⚠️</span> {error}
        </div>
      )}
    </div>
  );
}