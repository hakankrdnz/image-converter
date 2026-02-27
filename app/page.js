"use client";
import { useState, useRef, useCallback } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";

const FORMAT_OPTIONS = ["JPG", "PNG", "WEBP"];
const QUALITY_OPTIONS = [
  { label: "Yüksek (%90)", value: 0.9 },
  { label: "Orta (%75)", value: 0.75 },
  { label: "Düşük (%50)", value: 0.5 },
];

function convertImage(file, targetFormat, quality) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");

        if (targetFormat === "JPG") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        const mimeType =
          targetFormat === "JPG"
            ? "image/jpeg"
            : targetFormat === "PNG"
            ? "image/png"
            : "image/webp";

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const ext = targetFormat.toLowerCase();
              const originalName = file.name.replace(/\.[^/.]+$/, "");
              resolve({ blob, name: `${originalName}.${ext}` });
            } else {
              reject(new Error("Dönüştürme başarısız"));
            }
          },
          mimeType,
          quality
        );
      };
      img.onerror = () => reject(new Error("Resim yüklenemedi"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Dosya okunamadı"));
    reader.readAsDataURL(file);
  });
}

export default function Home() {
  const [files, setFiles] = useState([]);
  const [targetFormat, setTargetFormat] = useState("JPG");
  const [quality, setQuality] = useState(0.9);
  const [isDragging, setIsDragging] = useState(false);
  const [converting, setConverting] = useState(false);
  const [results, setResults] = useState([]);
  const fileInputRef = useRef(null);

  const addFiles = useCallback((newFiles) => {
    const imageFiles = Array.from(newFiles).filter((f) =>
      f.type.startsWith("image/")
    );
    setFiles((prev) => {
      const existing = new Set(prev.map((f) => f.name + f.size));
      const filtered = imageFiles.filter(
        (f) => !existing.has(f.name + f.size)
      );
      return [...prev, ...filtered];
    });
    setResults([]);
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setResults([]);
  };

  const handleConvert = async () => {
    if (!files.length) return;
    setConverting(true);
    setResults([]);
    const converted = [];
    for (const file of files) {
      try {
        const result = await convertImage(file, targetFormat, quality);
        const url = URL.createObjectURL(result.blob);
        converted.push({ ...result, url, status: "ok" });
      } catch (err) {
        converted.push({ name: file.name, status: "error" });
      }
    }
    setResults(converted);
    setConverting(false);
  };

  const downloadAll = async () => {
    const successful = results.filter((r) => r.status === "ok");
    if (successful.length === 1) {
      saveAs(successful[0].blob, successful[0].name);
      return;
    }
    const zip = new JSZip();
    for (const r of successful) {
      zip.file(r.name, r.blob);
    }
    const zipBlob = await zip.generateAsync({ type: "blob" });
    saveAs(zipBlob, "converted-images.zip");
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getExt = (filename) => filename.split(".").pop().toUpperCase();

  return (
    <main className="min-h-screen bg-[#0e0e10] text-white font-sans">
      {/* Header */}
      <header className="border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-md bg-amber-400 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
          <span className="font-bold text-base tracking-tight">ImageConvert</span>
        </div>
        <span className="text-xs text-white/30 font-mono">100% tarayıcıda işlenir</span>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Resim Formatı Dönüştürücü
          </h1>
          <p className="text-white/40 text-sm">
            PNG, JPEG, WEBP — toplu dönüştürme, ücretsiz, dosyalar sunucuya gitmez.
          </p>
        </div>

        {/* Options */}
        <div className="flex flex-wrap gap-3 mb-6 justify-center">
          <div className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-2.5">
            <span className="text-white/40 text-xs uppercase tracking-wider">Format</span>
            <div className="flex gap-1">
              {FORMAT_OPTIONS.map((f) => (
                <button
                  key={f}
                  onClick={() => { setTargetFormat(f); setResults([]); }}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                    targetFormat === f
                      ? "bg-amber-400 text-black"
                      : "text-white/50 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-2.5">
            <span className="text-white/40 text-xs uppercase tracking-wider">Kalite</span>
            <div className="flex gap-1">
              {QUALITY_OPTIONS.map((q) => (
                <button
                  key={q.value}
                  onClick={() => { setQuality(q.value); setResults([]); }}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                    quality === q.value
                      ? "bg-amber-400 text-black font-bold"
                      : "text-white/50 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all select-none mb-6 ${
            isDragging
              ? "border-amber-400 bg-amber-400/5"
              : "border-white/10 hover:border-white/20 hover:bg-white/[0.02]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
          <div className="flex flex-col items-center gap-3">
            <div className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${isDragging ? "border-amber-400 bg-amber-400/10" : "border-white/10"}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/50">
                <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
                <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
              </svg>
            </div>
            <div>
              <p className="text-white/70 font-medium text-sm">
                {isDragging ? "Bırak!" : "Dosya sürükle veya tıkla"}
              </p>
              <p className="text-white/25 text-xs mt-1">PNG, JPG, WEBP, GIF, BMP desteklenir</p>
            </div>
          </div>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="mb-6 space-y-2">
            {files.map((file, i) => {
              const result = results[i];
              return (
                <div
                  key={i}
                  className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-mono bg-white/10 px-2 py-0.5 rounded-md text-white/50 shrink-0">
                      {getExt(file.name)}
                    </span>
                    <span className="text-sm text-white/70 truncate">{file.name}</span>
                    <span className="text-xs text-white/25 shrink-0">{formatSize(file.size)}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    {result?.status === "ok" && (
                      <a
                        href={result.url}
                        download={result.name}
                        className="text-xs bg-amber-400/20 hover:bg-amber-400/30 text-amber-400 px-3 py-1.5 rounded-lg transition-all font-medium"
                        onClick={(e) => e.stopPropagation()}
                      >
                        İndir
                      </a>
                    )}
                    {result?.status === "error" && (
                      <span className="text-xs text-red-400">Hata</span>
                    )}
                    {!result && (
                      <button
                        onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                        className="text-white/20 hover:text-white/60 transition-colors text-lg leading-none"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Action Buttons */}
        {files.length > 0 && (
          <div className="flex gap-3">
            <button
              onClick={handleConvert}
              disabled={converting}
              className="flex-1 bg-amber-400 hover:bg-amber-300 disabled:bg-amber-400/30 text-black font-bold py-3.5 rounded-xl transition-all text-sm"
            >
              {converting
                ? "Dönüştürülüyor..."
                : `${files.length} Dosyayı Dönüştür → ${targetFormat}`}
            </button>
            {results.some((r) => r.status === "ok") && (
              <button
                onClick={downloadAll}
                className="bg-white/10 hover:bg-white/15 text-white font-medium py-3.5 px-6 rounded-xl transition-all text-sm"
              >
                {results.filter((r) => r.status === "ok").length > 1
                  ? "ZIP İndir"
                  : "İndir"}
              </button>
            )}
            <button
              onClick={() => { setFiles([]); setResults([]); }}
              className="bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 font-medium py-3.5 px-4 rounded-xl transition-all text-sm"
            >
              Temizle
            </button>
          </div>
        )}

        {/* Info Cards */}
        <div className="mt-16 grid grid-cols-3 gap-4">
          {[
            { icon: "🔒", title: "Gizlilik", desc: "Dosyalar tarayıcında işlenir, sunucuya gitmez." },
            { icon: "⚡", title: "Hızlı", desc: "Toplu dönüştürme, ZIP indirme desteği." },
            { icon: "🆓", title: "Ücretsiz", desc: "Sınırsız kullanım, kayıt gerekmez." },
          ].map((card) => (
            <div key={card.title} className="bg-white/[0.03] border border-white/5 rounded-2xl p-5">
              <div className="text-2xl mb-3">{card.icon}</div>
              <div className="text-sm font-semibold mb-1">{card.title}</div>
              <div className="text-xs text-white/35 leading-relaxed">{card.desc}</div>
            </div>
          ))}
        </div>

        {/* SEO Text */}
        <div className="mt-12 text-white/20 text-xs leading-relaxed space-y-2">
          <p>ImageConvert ile PNG&apos;yi JPG&apos;ye, WEBP&apos;yi PNG&apos;ye, JPG&apos;yi WEBP&apos;ye dönüştürebilirsiniz. Tüm işlemler tarayıcınızda gerçekleşir.</p>
          <p>Toplu dönüştürme özelliğiyle onlarca dosyayı aynı anda işleyebilir, ZIP olarak indirebilirsiniz.</p>
        </div>
      </div>

      <footer className="border-t border-white/5 text-center py-6 text-white/20 text-xs">
        ImageConvert — Ücretsiz Online Resim Dönüştürücü
      </footer>
    </main>
  );
}
