import { useState } from "react";
import { AnalyzeResponse, analyzeCompany } from "../api/client";

interface Props {
  onAnalyzed: (data: AnalyzeResponse) => void;
}

export default function HomePage({ onAnalyzed }: Props) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setError("");
    setLoading(true);
    try {
      const data = await analyzeCompany(url.trim());
      onAnalyzed(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "שגיאה בניתוח החברה. בדוק את ה-URL ונסה שוב.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="text-center mb-10">
        <div className="text-6xl mb-4">🔥</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">ניתוח סגנון כתיבה</h2>
        <p className="text-gray-500 text-lg">
          הזן קישור לדף חברה בלינקדאין — הכלי ינתח את סגנון הכתיבה שלה ויכין מדריך סגנון אישי.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            קישור לדף החברה בלינקדאין
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.linkedin.com/company/example"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm"
            dir="ltr"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              מנתח... (עלול לקחת עד 15 שניות)
            </span>
          ) : (
            "נתח חברה ✨"
          )}
        </button>
      </form>

      <div className="mt-10 bg-white border border-gray-200 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-800 mb-3">איך זה עובד?</h3>
        <ol className="space-y-2 text-sm text-gray-600 list-decimal list-inside">
          <li>מזין קישור לדף חברה בלינקדאין</li>
          <li>הכלי שולף את הפוסטים האחרונים של החברה</li>
          <li>GPT-4o מנתח את סגנון הכתיבה ויוצר מדריך סגנון</li>
          <li>מזין תוכן גולמי — מקבל פוסט מלוטש בסגנון החברה</li>
        </ol>
      </div>
    </div>
  );
}
