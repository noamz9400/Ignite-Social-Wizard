import { useState } from "react";
import { AnalyzeResponse } from "./api/client";
import HomePage from "./pages/HomePage";
import InspirationFeed from "./pages/InspirationFeed";
import PostGenerator from "./pages/PostGenerator";
import UsageDashboard from "./pages/UsageDashboard";

type Tab = "home" | "feed" | "generate" | "usage";

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [companyData, setCompanyData] = useState<AnalyzeResponse | null>(null);

  const tabs: { id: Tab; label: string; disabled?: boolean }[] = [
    { id: "home", label: "🔍 ניתוח חברה" },
    { id: "feed", label: "📰 פיד השראה", disabled: !companyData },
    { id: "generate", label: "✨ צור פוסט", disabled: !companyData },
    { id: "usage", label: "📊 עלויות" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-500 rounded-lg flex items-center justify-center text-white text-lg">🔥</div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Ignite Social Wizard</h1>
            <p className="text-xs text-gray-500">כתוב פוסטים בסגנון המובילים בתחום</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-4xl mx-auto px-6 flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => !t.disabled && setTab(t.id)}
              disabled={t.disabled}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === t.id
                  ? "border-brand-500 text-brand-600"
                  : t.disabled
                  ? "border-transparent text-gray-300 cursor-not-allowed"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {tab === "home" && (
          <HomePage
            onAnalyzed={(data) => {
              setCompanyData(data);
              setTab("feed");
            }}
          />
        )}
        {tab === "feed" && companyData && <InspirationFeed data={companyData} />}
        {tab === "generate" && companyData && (
          <PostGenerator companyId={companyData.company_id} styleGuide={companyData.style_guide} />
        )}
        {tab === "usage" && <UsageDashboard />}
      </main>
    </div>
  );
}
