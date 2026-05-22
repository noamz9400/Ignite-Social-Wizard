import { useState } from "react";
import { GenerateResponse, generatePost } from "../api/client";

interface Props {
  companyId: number;
  styleGuide: { id: number; guide_json: string; generated_at: string; llm_model: string };
}

export default function PostGenerator({ companyId, styleGuide }: Props) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const guide = JSON.parse(styleGuide.guide_json);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setError("");
    setLoading(true);
    try {
      const data = await generatePost(companyId, input.trim());
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "שגיאה ביצירת הפוסט.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.output_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-6 text-sm text-gray-600">
        <span className="font-medium text-gray-800">סגנון נבחר: </span>
        {guide.tone} · {guide.voice}
        <span className="text-xs text-gray-400 ml-2">({styleGuide.llm_model})</span>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            הכנס את התוכן הגולמי שלך
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={6}
            placeholder="כתב כאן את הרעיון, הנקודות העיקריות, או הטיוטה הראשונה..."
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm resize-none"
          />
          <p className="text-xs text-gray-400 mt-1">{input.length} תווים</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              יוצר פוסט...
            </span>
          ) : (
            "✨ צור פוסט"
          )}
        </button>
      </form>

      {result && (
        <div className="mt-8 bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800">הפוסט המוכן:</h3>
            <button
              onClick={handleCopy}
              className="text-sm text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1 transition-colors"
            >
              {copied ? "✓ הועתק!" : "📋 העתק"}
            </button>
          </div>
          <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed border-r-4 border-brand-500 pr-4">
            {result.output_text}
          </p>
          <div className="mt-4 pt-4 border-t border-gray-100 flex gap-4 text-xs text-gray-400">
            <span>🔢 {result.tokens_used.toLocaleString()} טוקנים</span>
            <span>💰 עלות: ${result.cost_estimate.toFixed(4)}</span>
            <span>🕒 {new Date(result.created_at).toLocaleTimeString("he-IL")}</span>
          </div>

          <button
            onClick={() => { setResult(null); setInput(""); }}
            className="mt-3 text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            צור פוסט חדש →
          </button>
        </div>
      )}
    </div>
  );
}
