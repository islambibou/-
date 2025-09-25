import React, { useEffect, useState } from "react";

export default function TopScorers() {
  const API_KEY = process.env.NEXT_PUBLIC_FOOTBALL_API_KEY;
  const [competitions, setCompetitions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [scorers, setScorers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCompetitions = async () => {
      if (!API_KEY) { setError("API Key مفقود"); setLoading(false); return; }
      try {
        const res = await fetch("https://api.football-data.org/v4/competitions", {
          headers: { "X-Auth-Token": API_KEY }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setCompetitions(data.competitions || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCompetitions();
  }, []);

  const fetchScorers = async (compId) => {
    if (!API_KEY) { setError("API Key مفقود"); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`https://api.football-data.org/v4/competitions/${compId}/scorers`, {
        headers: { "X-Auth-Token": API_KEY }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setScorers(data.scorers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4">قائمة الهدافين</h2>
      {error && <div className="text-red-600">❌ {error}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">اختر دوري</h3>
          <div className="max-h-80 overflow-auto">
            {competitions.map(c => (
              <button key={c.id} className={`w-full text-left p-2 ${selected === c.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                onClick={() => { setSelected(c.id); fetchScorers(c.id); }}>
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-gray-500">{c.area?.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">الهدّافون</h3>
          {loading ? <div>⏳ جاري جلب البيانات...</div> : (
            <table className="w-full text-center text-sm">
              <thead>
                <tr className="text-gray-600">
                  <th className="p-2 border">#</th>
                  <th className="p-2 border">اللاعب</th>
                  <th className="p-2 border">الفريق</th>
                  <th className="p-2 border">الأهداف</th>
                </tr>
              </thead>
              <tbody>
                {scorers.map((s, i) => (
                  <tr key={i}>
                    <td className="p-2 border">{i + 1}</td>
                    <td className="p-2 border">{s.player?.name}</td>
                    <td className="p-2 border">{s.team?.name}</td>
                    <td className="p-2 border font-bold">{s.goals}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
