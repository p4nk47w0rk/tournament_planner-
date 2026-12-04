"use client";

import { useTranslations } from "next-intl";

const VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "dev";
const COMMIT = (process.env.NEXT_PUBLIC_COMMIT_SHA ?? "local").slice(0, 7);
const BUILD_TIME = process.env.NEXT_PUBLIC_BUILD_TIME ?? "";

export default function BuildInfo() {
  const t = useTranslations("common");

  const commitUrl = `https://github.com/p4nk47w0rk/tournament_planner-/commit/${COMMIT}`;
  const formattedTime = BUILD_TIME
    ? new Date(BUILD_TIME).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className="mt-4 text-center">
      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 transition-colors">
        v{VERSION}
        {COMMIT !== "local" && (
          <>
            {" · "}
            <a
              href={commitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-dotted hover:text-sage dark:hover:text-dark-primary"
              aria-label={`Commit ${COMMIT}`}
            >
              {COMMIT}
            </a>
          </>
        )}
        {formattedTime && (
          <>
            {" · "}
            <span title={BUILD_TIME}>{formattedTime}</span>
          </>
        )}
      </span>
    </div>
  );
}
