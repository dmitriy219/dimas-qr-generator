"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

const DEFAULT_TEXT = "https://example.com";
const QR_DIMENSION = 420;
const EXPORT_DIMENSION = 2000;

export default function Home() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [isDownloading, setIsDownloading] = useState(false);
  const [previewSrc, setPreviewSrc] = useState("");
  const safeText = text.trim();

  useEffect(() => {
    let isCancelled = false;

    if (!safeText) {
      setPreviewSrc("");
      return undefined;
    }

    QRCode.toDataURL(safeText, {
      width: QR_DIMENSION,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#111111",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (!isCancelled) {
          setPreviewSrc(url);
        }
      })
      .catch((error) => {
        if (!isCancelled) {
          console.error("Failed to generate preview:", error);
          setPreviewSrc("");
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [safeText]);

  const downloadJpg = async () => {
    if (!safeText || isDownloading) {
      return;
    }

    setIsDownloading(true);

    try {
      const qrPng = await QRCode.toDataURL(safeText, {
        width: EXPORT_DIMENSION,
        margin: 2,
        errorCorrectionLevel: "H",
        color: {
          dark: "#111111",
          light: "#ffffff",
        },
      });

      const qrImage = new Image();
      qrImage.src = qrPng;

      await new Promise((resolve, reject) => {
        qrImage.onload = resolve;
        qrImage.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      canvas.width = EXPORT_DIMENSION;
      canvas.height = EXPORT_DIMENSION;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Canvas context is not available.");
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, EXPORT_DIMENSION, EXPORT_DIMENSION);
      ctx.drawImage(qrImage, 0, 0, EXPORT_DIMENSION, EXPORT_DIMENSION);

      const jpgData = canvas.toDataURL("image/jpeg", 1);
      const link = document.createElement("a");
      link.href = jpgData;
      link.download = "qr-code-2000x2000.jpg";
      link.click();
    } catch (error) {
      console.error("Failed to export JPG:", error);
      alert("Could not create JPG. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <main className="page-shell">
      <section className="card">
        <p className="eyebrow">QR Forge</p>
        <h1>Client-side QR code generator</h1>
        <p className="subtitle">
          Paste any text or URL and download a high-resolution `2000x2000` JPG in one click.
        </p>

        <label className="field-label" htmlFor="qr-text">
          Text to encode
        </label>
        <textarea
          id="qr-text"
          className="input"
          rows={5}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Enter URL, plain text, or any payload"
        />

        <div className="preview">
          {safeText ? (
            <img src={previewSrc} alt="Generated QR code preview" width={QR_DIMENSION} height={QR_DIMENSION} />
          ) : (
            <div className="preview-empty">Start typing to generate QR</div>
          )}
        </div>

        <button type="button" className="save-button" onClick={downloadJpg} disabled={!safeText || isDownloading}>
          {isDownloading ? "Rendering..." : "Save JPG (2000x2000)"}
        </button>
      </section>
    </main>
  );
}
