import { useEffect, useState } from "react";
import { UsageStats, getUsageStats } from "../api/client";

export default function UsageDashboard() {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsageStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-center text-gray-400 py-12">טוען...</p>;
  if (!stats) return <p className="text-center text-red-400 py-12">שגיאה בטעינת נתונים</p>;

  const cards = [
    { label: "קריאות Proxycurl", value: stats.total_proxycurl_calls, sub: `$${stats.total_proxycurl_cost.toFixed(4)}`, icon: "🔗" },
    { label: "טוקנים GPT-4o", value: stats.total_llm_tokens.toLocaleString(), sub: `$${stats.total_llm_cost.toFixed(4)}`, icon: "🤖" },
    { label: "עלות כוללת", value: `$${stats.total_cost.toFixed(4)}`, sub: `${stats.entries.length} פעולות`, icon: "💰" },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-6">📊 מעקב עלויות</h2>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="text-2xl mb-2">{c.icon}</div>
            <div className="text-2xl font-bold text-gray-900">{c.value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{c.label}</div>
            <div className="text-xs text-gray-400">{c.sub}</div>
          </div>
        ))}
      </div>

      {stats.entries.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 font-medium text-sm text-gray-700">
            היסטוריית פעולות
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["סוג", "קרדיטים/טוקנים", "עלות", "זמן"].map((h) => (
                  <th key={h} className="text-right px-5 py-2 text-xs text-gray-500 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.entries.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-5 py-2.5">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        e.action_type === "proxycurl"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-purple-100 text-purple-700"
                      }`}
                    >
                      {e.action_type}
                    </span>
                  </td>
                  <td className="px-5 py-2.5 text-gray-700">{e.credits_or_tokens.toLocaleString()}</td>
                  <td className="px-5 py-2.5 text-gray-700">${e.cost.toFixed(4)}</td>
                  <td className="px-5 py-2.5 text-gray-400 text-xs">
                    {new Date(e.timestamp).toLocaleString("he-IL")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {stats.entries.length === 0 && (
        <p className="text-center text-gray-400 py-8">אין פעולות עדיין</p>
      )}
    </div>
  );
}
