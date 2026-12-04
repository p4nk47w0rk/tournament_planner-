/**
 * GuestShareDialog
 *
 * Modal mit QR-Code und Share-Optionen für Gast-Links.
 * Wird auf der Turnier-Verwaltungsseite angezeigt.
 */

"use client";

import { useState, useCallback, useEffect } from "react";
import QRCode from "react-qr-code";

interface GuestShareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentSlug: string;
}

/**
 * Share-Dialog Komponente.
 * Zeigt QR-Code und Share-Optionen für Gast-Links.
 */
export default function GuestShareDialog({
  isOpen,
  onClose,
  tournamentSlug,
}: GuestShareDialogProps) {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ESC schliesst Dialog
  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  // Klick ausserhalb schliesst Dialog
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  // Token generieren/rotieren
  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/guest-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: tournamentSlug }),
      });

      if (!res.ok) {
        throw new Error("Token konnte nicht generiert werden");
      }

      const data = await res.json();
      setToken(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fehler aufgetreten");
    } finally {
      setLoading(false);
    }
  }, [tournamentSlug]);

  // Share über Web Share API
  const handleShare = useCallback(async () => {
    if (!token) return;

    const shareUrl = `https://bambinicup.vercel.app/g/${token}`;
    const shareTitle = `${tournamentSlug.replace(/-/g, " ")} — Live Ergebnisse`;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl });
      } catch {
        // User cancelled or share failed — no problem
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(shareUrl);
        // Could show a toast here
      } catch {
        // Clipboard not available
      }
    }
  }, [token, tournamentSlug]);

  // Link kopieren
  const handleCopyLink = useCallback(async () => {
    if (!token) return;

    const shareUrl = `https://bambinicup.vercel.app/g/${token}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard not available
    }
  }, [token]);

  if (!isOpen) return null;

  const guestUrl = token ? `https://bambinicup.vercel.app/g/${token}` : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Gast-Link und QR-Code"
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Gast-Link &amp; QR-Code
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            style={{ minWidth: "44px", minHeight: "44px" }}
            aria-label="Schliessen"
          >
            <svg
              className="w-5 h-5 text-slate-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* No token yet */}
          {!token && !loading && (
            <div className="text-center">
              <p className="text-slate-600 dark:text-slate-300 mb-4">
                Erstelle einen Gast-Link, den Teilnehmende scannen können.
              </p>
              <button
                onClick={handleGenerate}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-xl transition-colors"
                style={{ minHeight: "44px" }}
              >
                Gast-Link erstellen
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Wird erstellt...
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="text-center py-4">
              <p className="text-red-600 dark:text-red-400 mb-3">{error}</p>
              <button
                onClick={handleGenerate}
                className="text-sm text-green-600 dark:text-green-400 underline"
              >
                Erneut versuchen
              </button>
            </div>
          )}

          {/* Token present */}
          {token && guestUrl && (
            <div className="text-center">
              {/* QR Code */}
              <div className="bg-white p-4 rounded-xl inline-block mb-4 shadow-inner">
                <QRCode
                  value={guestUrl}
                  size={200}
                  fgColor="#0f172a"
                  bgColor="#ffffff"
                  level="M"
                />
              </div>

              {/* URL */}
              <div className="mb-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Gast-Link
                </p>
                <p className="text-sm font-mono text-slate-700 dark:text-slate-300 break-all bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
                  {guestUrl}
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleShare}
                  className="w-full bg-sage-600 hover:bg-sage-700 text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                  style={{ minHeight: "44px" }}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.287.696.287 1.093m0-1.093l9.643-6.211m-9.643 13.534c-.18-.324-.287-.696-.287-1.093m0 1.093c.18.324.287.696.287 1.093m0-1.093L7.217 10.907"
                    />
                  </svg>
                  Teilen
                </button>
                <button
                  onClick={handleCopyLink}
                  className="w-full border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium py-3 px-4 rounded-xl transition-colors hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center gap-2"
                  style={{ minHeight: "44px" }}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  Link kopieren
                </button>
                <button
                  onClick={handleGenerate}
                  className="w-full text-sm text-sage-600 dark:text-sage-400 hover:underline py-2"
                >
                  Neuen Link erstellen
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
