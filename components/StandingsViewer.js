import React, { useEffect, useRef, useState } from "react";

export default function StandingsViewer() {
  const API_KEY = process.env.NEXT_PUBLIC_FOOTBALL_API_KEY;
  const [competitions, setCompetitions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [table, setTable] = useState([]);
  const [loadingComps, setLoadingComps] = useState(true);
  const [loadingTable, setLoadingTable] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const fetchCompetitions = async () => {
      if (!API_KEY) { setError("API Key مفقود"); setLoadingComps(false); return; }
      try {
        const res = await fetch("https://api.football-data.org/v4/competitions", {
          headers: { "X-Auth-Token": API_KEY }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (mountedRef.current) {
          setCompetitions(Array.isArray(data.competitions) ? data.competitions : []);
        }
      } catch (err) {
        console.error(err);
        if (mountedRef.current) setError(err.message);
      } finally {
        if (mountedRef.current) setLoadingComps(false);
      }
    };
    fetchCompetitions();
    return () => { mountedRef.current = false; };
  }, []);

  const fetchStandings = async (compId) => {
    if (!API_KEY) { setError("API Key مفقود"); return; }
    setLoadingTable(true);
    setError(null);
    try {
      const res = await fetch(`https://api.football-data.org/v4/competitions/${compId}/standings`, {
        headers: { "X-Auth-Token": API_KEY }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const s = Array.isArray(data.standings) && data.standings[0] ? data.standings[0].table : [];
      setTable(s || []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoadingTable(false);
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4">ترتيب الدوريات</h2>

      {loadingComps ? (
        <div>⏳ جاري جلب قائمة الدوريات...</div>
      ) : error ? (
        <div className="text-red-600">❌ {error}</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-2">اختر الدوري</h3>
            <div className="max-h-96 overflow-auto">
              {competitions.map((c) => (
                <button
                  key={c.id}
                  className={`block w-full text-left p-2 rounded ${selected === c.id ? "bg-blue-50" : "hover:bg-gray-50"}`}
                  onClick={() => { setSelected(c.id); fetchStandings(c.id); }}
                >
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-gray-500">{c.area?.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-2">الترتيب</h3>
            {loadingTable ? <div>⏳ جاري جلب الترتيب...</div> : table.length === 0 ? <div className="text-gray-500">اختر دوريًا من اليسار لعرض الترتيب</div> : (
              <table className="w-full text-center border-collapse">
                <thead>
                  <tr className="text-sm text-gray-600">
                    <th className="p-2 border">#</th>
                    <th className="p-2 border">الفريق</th>
                    <th className="p-2 border">لعب</th>
                    <th className="p-2 border">ف</th>
                    <th className="p-2 border">ت</th>
                    <th className="p-2 border">خ</th>
                    <th className="p-2 border">نقاط</th>
                  </tr>
                </thead>
                <tbody>
                  {table.map((row) => (
                    <tr key={row.position} className="text-sm">
                      <td className="p-2 border">{row.position}</td>
                      <td className="p-2 border">{row.team?.name}</td>
                      <td className="p-2 border">{row.playedGames}</td>
                      <td className="p-2 border">{row.won}</td>
                      <td className="p-2 border">{row.draw}</td>
                      <td className="p-2 border">{row.lost}</td>
                      <td className="p-2 border font-bold">{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
