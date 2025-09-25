import React, { useEffect, useRef, useState } from "react";

/**
 * MatchesList
 * props:
 *  - type: "today" | "yesterday" | "tomorrow"
 *  - title: string
 */
export default function MatchesList({ type = "today", title = "مباريات" }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const mountedRef = useRef(true);
  const pollingRef = useRef(null);

  const API_KEY = process.env.NEXT_PUBLIC_FOOTBALL_API_KEY;
  const POLL_INTERVAL = Number(process.env.NEXT_PUBLIC_POLL_INTERVAL_MS || 15000);

  // احسب تاريخ الهدف بصيغة YYYY-MM-DD
  const getTargetDateISO = () => {
    const d = new Date();
    if (type === "yesterday") d.setDate(d.getDate() - 1);
    if (type === "tomorrow") d.setDate(d.getDate() + 1);
    const isoDate = d.toISOString().split("T")[0];
    return isoDate;
  };

  const fetchMatches = async () => {
    if (!API_KEY) {
      setError("API Key غير مُهيأ. ضع NEXT_PUBLIC_FOOTBALL_API_KEY في إعدادات البيئة.");
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const target = getTargetDateISO();
      // football-data.org يدعم params dateFrom/dateTo
      const url = `https://api.football-data.org/v4/matches?dateFrom=${target}&dateTo=${target}`;

      const res = await fetch(url, {
        headers: { "X-Auth-Token": API_KEY },
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${res.statusText} ${txt}`);
      }

      const data = await res.json();
      const list = Array.isArray(data.matches) ? data.matches : [];

      if (mountedRef.current) {
        setMatches(list);
        setLoading(false);
      }
    } catch (err) {
      console.error("خطأ أثناء جلب المباريات:", err);
      if (mountedRef.current) {
        setError(err.message || String(err));
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    const run = async () => {
      await fetchMatches();
      if (!mountedRef.current) return;
      pollingRef.current = setTimeout(run, POLL_INTERVAL);
    };
    run();

    return () => {
      mountedRef.current = false;
      if (pollingRef.current) clearTimeout(pollingRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4">{title}</h2>

      {loading && <div className="text-center p-6">⏳ جاري جلب المباريات...</div>}
      {error && <div className="bg-red-50 text-red-700 p-3 rounded mb-4">❌ {error}</div>}
      {!loading && !error && matches.length === 0 && (
        <div className="text-center text-gray-500 p-6">لا توجد مباريات في هذا التاريخ</div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((m) => (
          <article key={m.id} className="bg-white p-4 rounded-xl shadow">
            <div className="flex justify-between items-center mb-2">
              <div>
                <div className="text-sm text-gray-500">{m.competition?.name}</div>
                <div className="font-semibold">{m.homeTeam?.name} <span className="text-gray-400">vs</span> {m.awayTeam?.name}</div>
                <div className="text-xs text-gray-500">{new Date(m.utcDate).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-green-600">{m.score?.fullTime?.home ?? "-"}</div>
                <div className="text-xl font-bold text-green-600">{m.score?.fullTime?.away ?? "-"}</div>
              </div>
            </div>

            <div className="text-sm text-gray-600 space-y-1">
              {m.venue && <div>الملعب: {m.venue}</div>}
              {m.referees?.length > 0 && <div>الحكام: {m.referees.map(r => r.name).join(", ")}</div>}
              <div>الحالة: {m.status}</div>
            </div>

            <div className="mt-3 flex gap-2">
              <a
                className="flex-1 text-center bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                href="#"
                onClick={(e) => { e.preventDefault(); alert('ضع رابط البث الخاص بالمباراة هنا أو اربطه بمصدر بث خارجي.'); }}
              >
                مشاهدة البث
              </a>
              <button
                className="px-3 py-2 bg-gray-100 rounded"
                onClick={() => navigator.clipboard?.writeText(window.location.href)}
                title="نسخ رابط المباراة"
              >
                مشاركة
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
