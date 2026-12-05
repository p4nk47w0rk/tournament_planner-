/**
 * E2E-style Tests: GuestShareDialog — Full User Flow
 *
 * Simuliert den vollständigen User-Journey:
 * 1. Page zeigt "Teilen"-Button
 * 2. User klickt → Dialog öffnet sich
 * 3. User klickt "Gast-Link erstellen"
 * 4. API wird aufgerufen
 * 5. QR-Code erscheint mit URL
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import GuestShareDialog from "../GuestShareDialog";

// ============================================
// Mock fetch für /api/guest-token
// ============================================

const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock QRCode für stabilere Tests
vi.mock("react-qr-code", () => ({
  default: ({ value, size }: { value: string; size?: number }) => (
    <div data-testid="qr-code" data-value={value} data-size={size} />
  ),
}));

// Mock navigator.clipboard
Object.defineProperty(navigator, "clipboard", {
  value: {
    writeText: vi.fn().mockResolvedValue(undefined),
  },
  writable: true,
});

// Mock navigator.share
Object.defineProperty(navigator, "share", {
  value: vi.fn().mockResolvedValue(undefined),
  writable: true,
});

// ============================================
// Tests
// ============================================

describe("GuestShareDialog — E2E User Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Phase 1: Initial rendering", () => {
    it("should NOT render when isOpen is false", () => {
      const { container } = render(
        <GuestShareDialog
          isOpen={false}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      expect(container).toBeEmptyDOMElement();
    });

    it("should render with correct title when open", () => {
      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      expect(screen.getByText("Gast-Link & QR-Code")).toBeDefined();
    });

    it("should have correct aria attributes", () => {
      const dialog = render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      const overlay = dialog.container.querySelector('[role="dialog"]');
      expect(overlay).toHaveAttribute("aria-modal", "true");
      expect(overlay).toHaveAttribute("aria-label", "Gast-Link und QR-Code");
    });
  });

  describe("Phase 2: Initial state (no token yet)", () => {
    it("should show 'Gast-Link erstellen' button", () => {
      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      expect(screen.getByText(/Gast-Link erstellen/)).toBeDefined();
      expect(screen.getByText(/Erstelle einen Gast-Link/)).toBeDefined();
    });

    it("should NOT show loading indicator", () => {
      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      expect(screen.queryByText("Wird erstellt...")).toBeNull();
    });

    it("should NOT show error message", () => {
      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      expect(screen.queryByText("Fehler aufgetreten")).toBeNull();
      expect(
        screen.queryByText("Token konnte nicht generiert werden")
      ).toBeNull();
    });

    it("should NOT show QR code", () => {
      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      expect(screen.queryByTestId("qr-code")).toBeNull();
    });

    it("should NOT show share/copy buttons", () => {
      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      expect(screen.queryByText("Teilen")).toBeNull();
      expect(screen.queryByText("Link kopieren")).toBeNull();
    });
  });

  describe("Phase 3: Loading state", () => {
    it("should show loading spinner after click", async () => {
      // API call never resolves
      mockFetch.mockImplementation(() => new Promise(() => {}));

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      expect(screen.getByText("Wird erstellt...")).toBeDefined();
      expect(screen.queryByText("Gast-Link erstellen")).toBeNull();
    });
  });

  describe("Phase 4: Successful token generation", () => {
    it("should call API with correct slug", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "abcdef0123456789",
            url: "/g/abcdef0123456789",
          }),
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="bambinicup-2026"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith("/api/guest-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: "bambinicup-2026" }),
        });
      });
    });

    it("should render QR code with correct URL after success", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "abcdef0123456789",
            url: "/g/abcdef0123456789",
          }),
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(screen.getByTestId("qr-code")).toBeDefined();
      });

      const qrCode = screen.getByTestId("qr-code");
      expect(qrCode.getAttribute("data-value")).toBe(
        "https://bambinicup.vercel.app/g/abcdef0123456789"
      );
    });

    it("should show share and copy buttons after success", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "abcdef0123456789",
            url: "/g/abcdef0123456789",
          }),
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(screen.getByText("Teilen")).toBeDefined();
        expect(screen.getByText("Link kopieren")).toBeDefined();
      });
    });

    it("should show the guest URL", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "abcdef0123456789",
            url: "/g/abcdef0123456789",
          }),
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(screen.getByText("Gast-Link")).toBeDefined();
      });
    });
  });

  describe("Phase 5: Error handling", () => {
    it("should show error when API returns 500", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(
          screen.getByText("Token konnte nicht generiert werden")
        ).toBeDefined();
      });
    });

    it("should show error when API throws", async () => {
      mockFetch.mockRejectedValue(new Error("Network error"));

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(screen.getByText("Network error")).toBeDefined();
      });
    });

    it("should show retry button after error", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(screen.getByText("Erneut versuchen")).toBeDefined();
      });
    });
  });

  describe("Phase 6: Close dialog", () => {
    it("should close on Escape key", async () => {
      const onClose = vi.fn();

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={onClose}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.keyDown(document, { key: "Escape" });

      expect(onClose).toHaveBeenCalled();
    });

    it("should close on backdrop click", () => {
      const onClose = vi.fn();

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={onClose}
          tournamentSlug="test-tournament"
        />
      );

      const backdrop = document.querySelector('[role="dialog"]')!;
      fireEvent.click(backdrop);

      expect(onClose).toHaveBeenCalled();
    });

    it("should close on X button", () => {
      const onClose = vi.fn();

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={onClose}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByLabelText("Schliessen"));

      expect(onClose).toHaveBeenCalled();
    });
  });

  describe("Phase 7: Generate new token", () => {
    it("should replace token when clicking 'Neuen Link erstellen'", async () => {
      // First call
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "abcdef0123456789",
            url: "/g/abcdef0123456789",
          }),
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      // Generate first token
      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(screen.queryByTestId("qr-code")).toBeDefined();
      });

      // Generate new token
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "1234567890abcdef",
            url: "/g/1234567890abcdef",
          }),
      });

      fireEvent.click(screen.getByText("Neuen Link erstellen"));

      await waitFor(() => {
        const qrCode = screen.getByTestId("qr-code");
        expect(qrCode.getAttribute("data-value")).toBe(
          "https://bambinicup.vercel.app/g/1234567890abcdef"
        );
      });
    });
  });

  describe("Phase 8: Copy link", () => {
    it("should copy URL to clipboard", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "abcdef0123456789",
            url: "/g/abcdef0123456789",
          }),
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(screen.getByText("Link kopieren")).toBeDefined();
      });

      fireEvent.click(screen.getByText("Link kopieren"));

      await waitFor(() => {
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
          "https://bambinicup.vercel.app/g/abcdef0123456789"
        );
      });
    });
  });

  describe("Phase 9: Share via Web Share API", () => {
    it("should call navigator.share when available", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "abcdef0123456789",
            url: "/g/abcdef0123456789",
          }),
      });

      render(
        <GuestShareDialog
          isOpen={true}
          onClose={() => {}}
          tournamentSlug="test-tournament"
        />
      );

      fireEvent.click(screen.getByText("Gast-Link erstellen"));

      await waitFor(() => {
        expect(screen.getByText("Teilen")).toBeDefined();
      });

      fireEvent.click(screen.getByText("Teilen"));

      await waitFor(() => {
        expect(navigator.share).toHaveBeenCalledWith({
          title: "test tournament — Live Ergebnisse",
          url: "https://bambinicup.vercel.app/g/abcdef0123456789",
        });
      });
    });
  });
});
