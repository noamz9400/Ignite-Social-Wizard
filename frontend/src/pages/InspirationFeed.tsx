import { AnalyzeResponse } from "../api/client";

interface Props {
  data: AnalyzeResponse;
}

export default function InspirationFeed({ data }: Props) {
  const guide = JSON.parse(data.style_guide.guide_json);

  return (
    <div>
      {/* Company + cache badge */}
      <div className="flex items-center gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {data.company_name || data.linkedin_url}
          </h2>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              data.from_cache
                ? "bg-green-100 text-green-700"
                : "bg-brand-50 text-brand-600"
            }`}
          >
            {data.from_cache ? "✓ מה-cache (ללא עלות נוספת)" : "⚡ נסרק עכשיו"}
          </span>
        </div>
      </div>

      {/* Style guide summary */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
        <h3 className="font-semibold text-gray-800 mb-3">🎨 מדריך סגנון</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            ["טון", guide.tone],
            ["קול", guide.voice],
            ["אורך ממוצע", `${guide.avg_post_length} מילים`],
            ["אמוג'י", guide.emoji_usage],
            ["האשטאגים", guide.hashtag_style],
          ].map(([label, val]) =>
            val ? (
              <div key={label} className="bg-gray-50 rounded-lg px-3 py-2">
                <span className="text-gray-500 text-xs">{label}</span>
                <p className="font-medium text-gray-800 mt-0.5">{val}</p>
              </div>
            ) : null
          )}
        </div>
        {guide.hook_patterns?.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-1">פתיחות נפוצות:</p>
            <ul className="text-sm text-gray-700 space-y-0.5 list-disc list-inside">
              {guide.hook_patterns.map((h: string, i: number) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Posts */}
      <h3 className="font-semibold text-gray-800 mb-3">📰 פוסטים מקוריים ({data.posts.length})</h3>
      <div className="space-y-4">
        {data.posts.map((post) => (
          <div key={post.id} className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{post.post_text}</p>
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
              {post.posted_at && (
                <span className="text-xs text-gray-400">
                  {new Date(post.posted_at).toLocaleDateString("he-IL")}
                </span>
              )}
              {post.post_url && (
                <a
                  href={post.post_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-brand-600 hover:underline"
                >
                  צפה בלינקדאין ↗
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
