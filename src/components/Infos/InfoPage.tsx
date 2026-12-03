"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import ImageDialog from "../Shared/ImageDialog";
import { LeafletMap, VENUE } from "./InfoMap";

function InvitationSection({
  invitationUrl,
  tournamentName,
  t,
  onOpenFlyer,
}: {
  invitationUrl?: string;
  tournamentName: string;
  t: ReturnType<typeof useTranslations>;
  onOpenFlyer: () => void;
}) {
  if (!invitationUrl) return null;
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-slate-ink text-slate-ink mb-4 flex items-center gap-2">
        📋 {t("invitation")}
      </h2>
      <div className="bg-paper dark:bg-paper border border-slate-hairline dark:border-slate-hairline rounded-2xl p-6">
        <button
          onClick={onOpenFlyer}
          className="cursor-pointer group focus:outline-none focus:ring-2 focus:ring-sage focus:ring-offset-2 dark:focus:ring-offset-dark-bg rounded-xl"
          aria-label="Einladung vergrößern"
        >
          <div className="relative w-[250px] overflow-hidden rounded-xl border border-slate-hairline dark:border-slate-hairline transition-shadow duration-200 group-hover:shadow-lg bg-alabaster dark:bg-muted">
            <img
              src={invitationUrl}
              alt={`${tournamentName} Einladung`}
              className="w-full h-auto object-contain px-4 py-4 transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-slate-ink/0 group-hover:bg-slate-ink/10 dark:group-hover:bg-dark-text/20 transition-colors duration-200 flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-paper/90 dark:bg-paper/80 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-medium text-slate-ink dark:text-dark-text flex items-center gap-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"
                  />
                </svg>
                {t("viewFull")}
              </span>
            </div>
          </div>
        </button>
      </div>
    </section>
  );
}

function RulesSection({ t }: { t: ReturnType<typeof useTranslations> }) {
  return (
    <section className="mb-12">
      <h2 className="text-xl font-bold text-slate-ink text-slate-ink mb-4 flex items-center gap-2">
        ⚽ {t("rules")}
      </h2>
      <div className="bg-paper dark:bg-paper border border-slate-hairline dark:border-slate-hairline rounded-2xl p-6">
        <ul className="space-y-3">
          {t.raw("rulesItems").map((item: string, i: number) => (
            <li
              key={i}
              className="flex items-start gap-3 text-sm text-slate-stone text-slate-stone"
            >
              <span className="w-6 h-6 rounded-full bg-sage-mist dark:bg-muted flex items-center justify-center text-xs text-sage-dark text-sage shrink-0 mt-0.5 font-mono">
                {i + 1}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CanteenSection({ t }: { t: ReturnType<typeof useTranslations> }) {
  return (
    <section className="mb-12">
      <h2 className="text-xl font-bold text-slate-ink text-slate-ink mb-4 flex items-center gap-2">
        🍕 {t("canteen")}
      </h2>
      <div className="bg-paper dark:bg-paper border border-slate-hairline dark:border-slate-hairline rounded-2xl p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {t.raw("canteenItems").map((item: string, i: number) => (
            <div
              key={i}
              className="flex items-center gap-3 text-sm text-slate-stone text-slate-stone"
            >
              <span className="w-2 h-2 rounded-full bg-terracotta shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RouteSection({
  venue,
  t,
  userAddress,
  onAddressChange,
  onRoutePlan,
}: {
  venue: typeof VENUE;
  t: ReturnType<typeof useTranslations>;
  userAddress: string;
  onAddressChange: (addr: string) => void;
  onRoutePlan: () => void;
}) {
  return (
    <section className="mb-12">
      <h2 className="text-xl font-bold text-slate-ink text-slate-ink mb-4 flex items-center gap-2">
        📍 {t("location")}
      </h2>
      <div className="bg-paper dark:bg-paper border border-slate-hairline dark:border-slate-hairline rounded-2xl p-6 space-y-5">
        <LeafletMap venue={venue} />
        <div>
          <p className="text-sm text-slate-stone text-slate-stone mb-3">
            {venue.name} · {venue.address}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Deine Adresse (optional)"
              value={userAddress}
              onChange={(e) => onAddressChange(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-hairline dark:border-slate-hairline bg-paper dark:bg-paper text-sm text-slate-ink dark:text-dark-text placeholder:text-slate-stone/50 dark:placeholder:text-slate-stone/40 focus:outline-none focus:ring-2 focus:ring-sage dark:focus:ring-sage focus:ring-offset-0"
              aria-label="Startadresse für Routenplanung"
            />
            <button
              onClick={onRoutePlan}
              disabled={!userAddress.trim()}
              className="btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              🗺️ Route planen
            </button>
          </div>
          <p className="text-xs text-slate-stone/70 dark:text-slate-stone/50 mt-2">
            Öffnet Google Maps mit deiner Route zum Turnierort
          </p>
        </div>
      </div>
    </section>
  );
}

function OrganizerSection({ t }: { t: ReturnType<typeof useTranslations> }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-slate-ink text-slate-ink mb-4 flex items-center gap-2">
        🏆 {t("organizers")}
      </h2>
      <div className="bg-paper dark:bg-paper border border-slate-hairline dark:border-slate-hairline rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <img
            src="/logos/vylemov.png"
            alt="SK Stap-Tratec Vilémov Logo"
            className="h-24 w-auto shrink-0 rounded-lg"
          />
          <div className="flex-1 space-y-3 text-sm text-slate-stone text-slate-stone">
            <div className="flex justify-between py-2 border-b border-slate-hairline dark:border-slate-hairline">
              <span>Veranstalter</span>
              <span className="font-medium text-slate-ink text-slate-ink">
                SK Stap-Tratec Vilémov
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-hairline dark:border-slate-hairline">
              <span>Turniersteuerung</span>
              <span className="font-medium text-slate-ink text-slate-ink">
                L. Sklenář
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span>Website</span>
              <a
                href="https://skvilemov.cz"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-sage text-sage hover:underline"
              >
                skvilemov.cz
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function InfoPage() {
  const t = useTranslations("info");
  const params = useParams();
  const slug = params?.slug as string | undefined;
  const [flyerOpen, setFlyerOpen] = useState(false);
  const [userAddress, setUserAddress] = useState("");

  const tournamentSlug = slug === "bambini-cup-2026" ? slug : undefined;
  const tournamentName = "Bambini-Cup 2026";
  const invitationUrl = tournamentSlug
    ? "/flyers/bambini-cup-2026.jpeg"
    : undefined;

  const handleOpenFlyer = () => setFlyerOpen(true);
  const handleRoutePlan = () => {
    const dest = encodeURIComponent(`${VENUE.name}, ${VENUE.address}`);
    const url = userAddress.trim()
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(userAddress)}&destination=${dest}`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <InvitationSection
        invitationUrl={invitationUrl}
        tournamentName={tournamentName}
        t={t}
        onOpenFlyer={handleOpenFlyer}
      />
      <RulesSection t={t} />
      <CanteenSection t={t} />
      <RouteSection
        venue={VENUE}
        t={t}
        userAddress={userAddress}
        onAddressChange={setUserAddress}
        onRoutePlan={handleRoutePlan}
      />
      <OrganizerSection t={t} />
      {flyerOpen && invitationUrl && (
        <ImageDialog
          src={invitationUrl}
          alt={`${tournamentName} Einladung`}
          onClose={() => setFlyerOpen(false)}
        />
      )}
    </div>
  );
}
