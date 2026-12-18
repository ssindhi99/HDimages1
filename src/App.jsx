import React, { useRef, useState, useCallback, useEffect } from "react";

/**
 * Self-contained inline SVG icons (zero external dependencies)
 */
const Icons = {
  Upload: ({ className = "" }) => (
    <svg
      className={className}
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  Plus: ({ size = 20 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  RefreshCw: ({ size = 18 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  ),
  Download: ({ size = 18 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  AlertCircle: ({ size = 32, className = "" }) => (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  Sparkles: ({ size = 12 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
    </svg>
  ),
  ArrowRight: ({ size = 16 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
};

/**
 * Resolution and quality constants preserved from the original implementation
 */
const MIN_GOOD_WIDTH = 1920;
const MIN_GOOD_HEIGHT = 1080;
const MIN_GOOD_MP = 2;
const MIN_IMAGE_PX = 1600;

/**
 * Calculates the target upscaled dimensions while maintaining aspect ratio
 */
function getTargetSize(width, height) {
  let scaleW = MIN_GOOD_WIDTH / width;
  let scaleH = MIN_GOOD_HEIGHT / height;
  let scaleMinW = MIN_IMAGE_PX / width;
  let scaleMinH = MIN_IMAGE_PX / height;
  let scaleMP = Math.sqrt((MIN_GOOD_MP * 1_000_000) / (width * height));
  const scale = Math.max(scaleW, scaleH, scaleMinW, scaleMinH, scaleMP, 1);
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

/**
 * Appends '-hd' before the file extension
 */
function getHdFileName(originalName) {
  const lastDot = originalName.lastIndexOf(".");
  if (lastDot > 0) {
    return (
      originalName.substring(0, lastDot) +
      "-hd" +
      originalName.substring(lastDot)
    );
  } else {
    return originalName + "-hd.jpg";
  }
}

/**
 * Formats byte sizes into human-readable strings
 */
function formatBytes(bytes) {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

/**
 * Performs high-quality canvas resizing and exports as JPEG
 */
function resizeImageToGoodQuality(img, cb, fileName) {
  const { width: targetW, height: targetH } = getTargetSize(
    img.width,
    img.height
  );
  if (!img.width || !img.height) {
    cb(null, 0, 0);
    return;
  }
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  // Enable high-quality image smoothing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetW, targetH);
  canvas.toBlob(
    (blob) => {
      cb(blob, targetW, targetH, getHdFileName(fileName));
    },
    "image/jpeg",
    0.95
  );
}

/**
 * Main ImageUpscaler Component
 * Features drag-and-drop, responsive CSS Grid, batch downloads,
 * and adaptive light/dark mode support.
 */
function ImageUpscaler() {
  const [images, setImages] = useState([]);
  const [converted, setConverted] = useState({});
  const [processing, setProcessing] = useState(false);
  const [hasUploaded, setHasUploaded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  // Clean up object URLs on unmount or reset to prevent memory leaks
  useEffect(() => {
    return () => {
      images.forEach((img) => {
        if (img.src) URL.revokeObjectURL(img.src);
      });
      Object.values(converted).forEach((conv) => {
        if (conv.src) URL.revokeObjectURL(conv.src);
      });
    };
  }, [images, converted]);

  const handleFiles = useCallback((fileList) => {
    if (!fileList || fileList.length === 0) return;

    const validFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/")
    );

    if (validFiles.length === 0) return;

    setImages([]);
    setConverted({});
    setProcessing(true);
    setHasUploaded(true);

    let loaded = 0;
    let imageInfos = new Array(validFiles.length);

    validFiles.forEach((file, idx) => {
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        const width = img.width;
        const height = img.height;
        const id = `${file.name}_${file.size}_${file.lastModified}_${idx}`;
        const { width: newWidth, height: newHeight } = getTargetSize(
          width,
          height
        );

        imageInfos[idx] = {
          file,
          src: objectUrl,
          width,
          height,
          id,
          newWidth,
          newHeight,
          fileName: file.name,
        };

        const autoImg = new window.Image();
        autoImg.onload = () => {
          resizeImageToGoodQuality(
            autoImg,
            (blob, w, h, hdName) => {
              if (blob) {
                setConverted((prev) => ({
                  ...prev,
                  [id]: {
                    src: URL.createObjectURL(blob),
                    width: w,
                    height: h,
                    blob,
                    name: hdName,
                    size: blob.size,
                  },
                }));
              }
            },
            file.name
          );
        };
        autoImg.src = objectUrl;

        loaded += 1;
        if (loaded === validFiles.length) {
          setImages(imageInfos);
          setProcessing(false);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        imageInfos[idx] = {
          error: "Failed to load image. File may be corrupted.",
          file,
          fileName: file.name,
          id: `${file.name}_${file.size}_${file.lastModified}_${idx}`,
        };
        loaded += 1;
        if (loaded === validFiles.length) {
          setImages(imageInfos);
          setProcessing(false);
        }
      };

      img.src = objectUrl;
    });
  }, []);

  const handleDownloadAllConverted = () => {
    images.forEach((img, index) => {
      const conv = converted[img.id];
      if (!conv || !conv.src) return;
      // Slight stagger helps prevent browsers from blocking multiple simultaneous downloads
      setTimeout(() => {
        const a = document.createElement("a");
        a.href = conv.src;
        a.download = conv.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }, index * 150);
    });
  };

  const handleNewImageClick = () => {
    setImages([]);
    setConverted({});
    setHasUploaded(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const convertedCount = Object.keys(converted).length;

  return (
    <div className="upscaler-card">
      {/* Hidden File Input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden-input"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Initial Upload State */}
      {!hasUploaded && (
        <div
          className={`dropzone ${isDragging ? "dropzone-active" : ""}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => inputRef.current && inputRef.current.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              inputRef.current && inputRef.current.click();
            }
          }}
        >
          <div className="dropzone-icon-wrapper">
            <Icons.Upload className="dropzone-icon" />
          </div>
          <h2 className="dropzone-title">
            {isDragging ? "यहाँ फोटो छोड़ें" : "फोटो अपलोड करें"}
          </h2>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current && inputRef.current.click();
            }}
          >
            <Icons.Plus size={20} />
            <span>फोटो चुनें</span>
          </button>
        </div>
      )}

      {/* Results & Workspace State */}
      {hasUploaded && (
        <div className="workspace">
          {/* Responsive Action Bar */}
          <div className="action-bar">
            <div className="action-bar-buttons">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleNewImageClick}
              >
                <Icons.RefreshCw size={18} />
                <span>नया अपलोड</span>
              </button>

              <button
                type="button"
                className="btn btn-success"
                onClick={handleDownloadAllConverted}
                disabled={convertedCount === 0}
              >
                <Icons.Download size={18} />
                <span>
                  सभी डाउनलोड करें{convertedCount > 0 ? ` (${convertedCount})` : ""}
                </span>
              </button>
            </div>
          </div>

          {/* Loading Indicator */}
          {processing && (
            <div className="processing-banner">
              <div className="spinner" />
              <span>Enhancing image dimensions to HD standard...</span>
            </div>
          )}

          {/* Responsive Image Grid */}
          <div className="image-grid">
            {images.map((img) => {
              const conv = converted[img.id];
              const isUpscaled =
                !img.error &&
                (img.newWidth > img.width || img.newHeight > img.height);

              return (
                <article key={img.id} className="image-card">
                  {img.error ? (
                    <div className="image-card-error">
                      <Icons.AlertCircle size={32} className="error-icon" />
                      <p className="error-filename">{img.fileName}</p>
                      <p className="error-message">{img.error}</p>
                    </div>
                  ) : (
                    <>
                      {/* Thumbnail Preview Container */}
                      <div className="image-preview-wrapper">
                        <img
                          src={img.src}
                          alt={img.fileName}
                          className="image-preview"
                          loading="lazy"
                        />
                        <div className="image-badge-top">
                          {conv ? (
                            <span className="badge badge-hd">
                              <Icons.Sparkles size={12} />
                              HD Ready
                            </span>
                          ) : (
                            <span className="badge badge-processing">
                              Processing...
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Image Metadata & Comparison */}
                      <div className="image-details">
                        {/* Resolution Comparison Box */}
                        <div className="resolution-box">
                          <div className="res-col">
                            <span className="res-label">Original</span>
                            <span className="res-value">
                              {img.width} × {img.height}
                            </span>
                            <span className="res-size">
                              {formatBytes(img.file?.size)}
                            </span>
                          </div>

                          <div className="res-arrow">
                            <Icons.ArrowRight size={16} />
                          </div>

                          <div className="res-col res-col-new">
                            <span className="res-label">
                              {isUpscaled ? "Upscaled HD" : "Optimized HD"}
                            </span>
                            <span className="res-value res-highlight">
                              {img.newWidth} × {img.newHeight}
                            </span>
                            <span className="res-size">
                              {conv ? formatBytes(conv.size) : "..."}
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Root App Component
 * Wraps ImageUpscaler in a responsive viewport layout with embedded CSS
 * for Light/Dark mode and all screen sizes.
 */
export default function App() {
  return (
    <div className="app-shell">
      <style>{`
        /* ==========================================================================
           CSS Custom Properties & Theme Tokens (Auto Light & Dark Mode)
           ========================================================================== */
        :root {
          --bg-page: #f4f6f9;
          --bg-surface: #ffffff;
          --bg-subtle: #f8fafc;
          --bg-elevated: #f1f5f9;
          --text-primary: #0f172a;
          --text-secondary: #475569;
          --text-muted: #64748b;
          --border-color: #e2e8f0;
          --border-hover: #cbd5e1;

          --primary: #2563eb;
          --primary-hover: #1d4ed8;
          --primary-soft: rgba(37, 99, 235, 0.08);
          --primary-border: rgba(37, 99, 235, 0.25);

          --success: #16a34a;
          --success-hover: #15803d;
          --success-soft: rgba(22, 163, 74, 0.1);

          --danger: #dc2626;
          --danger-soft: rgba(220, 38, 38, 0.08);

          --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.05);
          --shadow-md: 0 8px 24px -4px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.04);
          --shadow-lg: 0 16px 36px -6px rgba(15, 23, 42, 0.1);

          --radius-sm: 8px;
          --radius-md: 12px;
          --radius-lg: 18px;
          --radius-xl: 24px;
        }

        @media (prefers-color-scheme: dark) {
          :root {
            --bg-page: #0b1120;
            --bg-surface: #111827;
            --bg-subtle: #1e293b;
            --bg-elevated: #1e293b;
            --text-primary: #f8fafc;
            --text-secondary: #cbd5e1;
            --text-muted: #94a3b8;
            --border-color: #1f2937;
            --border-hover: #334155;

            --primary: #3b82f6;
            --primary-hover: #2563eb;
            --primary-soft: rgba(59, 130, 246, 0.14);
            --primary-border: rgba(59, 130, 246, 0.35);

            --success: #22c55e;
            --success-hover: #16a34a;
            --success-soft: rgba(34, 197, 94, 0.15);

            --danger: #ef4444;
            --danger-soft: rgba(239, 68, 68, 0.15);

            --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
            --shadow-md: 0 10px 28px -4px rgba(0, 0, 0, 0.45);
            --shadow-lg: 0 20px 40px -6px rgba(0, 0, 0, 0.6);
          }
        }

        /* ==========================================================================
           Base Reset & App Shell Layout
           ========================================================================== */
        *, *::before, *::after {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 0;
          background-color: var(--bg-page);
          color: var(--text-primary);
          font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          line-height: 1.5;
        }

        .app-shell {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* Main Container */
        .app-main {
          flex: 1;
          width: 100%;
          max-width: 1240px;
          margin: 0 auto;
          padding: 28px 20px 48px;
          display: flex;
          flex-direction: column;
        }

        /* ==========================================================================
           ImageUpscaler Card & Dropzone
           ========================================================================== */
        .upscaler-card {
          background-color: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-md);
          padding: 28px;
          width: 100%;
        }

        .hidden-input {
          display: none;
        }

        .dropzone {
          border: 2px dashed var(--border-hover);
          border-radius: var(--radius-lg);
          background-color: var(--bg-subtle);
          padding: 56px 24px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .dropzone:hover,
        .dropzone:focus-visible,
        .dropzone-active {
          border-color: var(--primary);
          background-color: var(--primary-soft);
          outline: none;
        }

        .dropzone-icon-wrapper {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background-color: var(--bg-surface);
          border: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 18px;
          box-shadow: var(--shadow-sm);
          color: var(--primary);
          transition: transform 0.2s ease;
        }

        .dropzone:hover .dropzone-icon-wrapper {
          transform: translateY(-3px);
        }

        .dropzone-icon {
          width: 28px;
          height: 28px;
        }

        .dropzone-title {
          margin: 0 0 18px;
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        /* ==========================================================================
           Buttons
           ========================================================================== */
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-family: inherit;
          font-weight: 600;
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.18s ease;
          white-space: nowrap;
        }

        .btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .btn-lg {
          padding: 14px 28px;
          font-size: 1rem;
          box-shadow: 0 4px 14px rgba(37, 99, 235, 0.25);
        }

        .btn-primary {
          background-color: var(--primary);
          color: #ffffff;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: var(--primary-hover);
          transform: translateY(-1px);
        }

        .btn-success {
          background-color: var(--success);
          color: #ffffff;
          padding: 11px 20px;
          font-size: 0.95rem;
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.2);
        }

        .btn-success:hover:not(:disabled) {
          background-color: var(--success-hover);
          transform: translateY(-1px);
        }

        .btn-secondary {
          background-color: var(--bg-elevated);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
          padding: 11px 18px;
          font-size: 0.95rem;
        }

        .btn-secondary:hover:not(:disabled) {
          border-color: var(--border-hover);
          background-color: var(--border-color);
        }

        /* ==========================================================================
           Workspace & Action Bar
           ========================================================================== */
        .action-bar {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 16px;
          padding-bottom: 20px;
          margin-bottom: 24px;
          border-bottom: 1px solid var(--border-color);
        }

        .action-bar-buttons {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .processing-banner {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          border-radius: var(--radius-md);
          background-color: var(--primary-soft);
          border: 1px solid var(--primary-border);
          color: var(--primary);
          font-weight: 600;
          font-size: 0.95rem;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2.5px solid var(--primary-border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.75s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* ==========================================================================
           Responsive Image Grid & Cards
           ========================================================================== */
        .image-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 16px;
        }

        .image-card {
          background-color: var(--bg-subtle);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }

        .image-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
          border-color: var(--border-hover);
        }

        .image-preview-wrapper {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          background-color: var(--bg-elevated);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 8px;
        }

        .image-preview {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          border-radius: 6px;
          box-shadow: var(--shadow-sm);
        }

        .image-badge-top {
          position: absolute;
          top: 10px;
          right: 10px;
        }

        .badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 999px;
          backdrop-filter: blur(6px);
        }

        .badge-hd {
          background-color: rgba(22, 163, 74, 0.92);
          color: #ffffff;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
        }

        .badge-processing {
          background-color: rgba(15, 23, 42, 0.75);
          color: #ffffff;
        }

        .image-details {
          padding: 10px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        /* Resolution Comparison Box */
        .resolution-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background-color: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 7px 9px;
          gap: 6px;
        }

        .res-col {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .res-col-new {
          text-align: right;
        }

        .res-label {
          font-size: 0.64rem;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--text-muted);
          font-weight: 600;
        }

        .res-value {
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--text-primary);
          font-variant-numeric: tabular-nums;
        }

        .res-highlight {
          color: var(--success);
        }

        .res-size {
          font-size: 0.68rem;
          color: var(--text-muted);
        }

        .res-arrow {
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        /* Error Card */
        .image-card-error {
          padding: 32px 20px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          flex: 1;
          background-color: var(--danger-soft);
        }

        .error-icon {
          color: var(--danger);
          margin-bottom: 10px;
        }

        .error-filename {
          margin: 0 0 4px;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-primary);
          word-break: break-all;
        }

        .error-message {
          margin: 0;
          font-size: 0.82rem;
          color: var(--danger);
        }

        /* Footer */
        .app-footer {
          text-align: center;
          padding: 18px 20px;
          font-size: 0.82rem;
          color: var(--text-muted);
          border-top: 1px solid var(--border-color);
          background-color: var(--bg-surface);
        }

        /* ==========================================================================
           Responsive Breakpoints (Mobile, Tablet, Desktop)
           ========================================================================== */
        @media (max-width: 768px) {
          .app-main {
            padding: 16px 14px 36px;
          }

          .upscaler-card {
            padding: 18px;
            border-radius: var(--radius-lg);
          }

          .action-bar {
            flex-direction: column;
            align-items: stretch;
          }

          .action-bar-buttons {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .action-bar-buttons .btn {
            width: 100%;
            padding: 11px 12px;
            font-size: 0.88rem;
          }

          .dropzone {
            padding: 40px 16px;
          }

          .dropzone-title {
            font-size: 1.15rem;
          }
        }

        @media (max-width: 480px) {
          .image-grid {
            grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
            gap: 12px;
          }

          .action-bar-buttons {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Main Content Area */}
      <main className="app-main">
        <ImageUpscaler />
      </main>

      {/* Footer */}
      <footer className="app-footer">
        Images are processed locally on your device for maximum speed and privacy.
      </footer>
    </div>
  );
}
