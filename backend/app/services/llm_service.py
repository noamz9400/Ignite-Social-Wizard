import json

from openai import AsyncOpenAI

from app.core.config import settings

_client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

_INPUT_COST_PER_TOKEN = 2.50 / 1_000_000   # gpt-4o
_OUTPUT_COST_PER_TOKEN = 10.00 / 1_000_000


async def analyze_style(posts: list[str]) -> dict:
    combined = "\n\n---\n\n".join(posts[:10])
    prompt = f"""You are a content strategist. Analyze the following LinkedIn posts and create a detailed style guide.
Return ONLY valid JSON with these keys:
- tone: (e.g. "professional", "inspirational", "educational")
- voice: short description of the writing voice
- avg_post_length: estimated average word count
- common_structures: list of 2-3 structural patterns observed
- emoji_usage: "none" | "minimal" | "moderate" | "heavy"
- hashtag_style: description of hashtag usage
- hook_patterns: list of common opening patterns
- cta_patterns: list of common call-to-action patterns

Posts to analyze:
{combined}"""

    response = await _client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        temperature=0.3,
    )
    return json.loads(response.choices[0].message.content)


async def generate_post(style_guide: dict, user_input: str) -> tuple[str, int, float]:
    guide_str = json.dumps(style_guide, ensure_ascii=False, indent=2)
    prompt = f"""You are a LinkedIn content writer. Using the style guide below, rewrite the user's raw content into a polished LinkedIn post.

STYLE GUIDE:
{guide_str}

USER'S RAW CONTENT:
{user_input}

Write ONLY the final LinkedIn post. Match the tone, structure, emoji usage, and hashtag style from the guide exactly."""

    response = await _client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
    )
    output = response.choices[0].message.content
    usage = response.usage
    tokens_in = usage.prompt_tokens
    tokens_out = usage.completion_tokens
    cost = tokens_in * _INPUT_COST_PER_TOKEN + tokens_out * _OUTPUT_COST_PER_TOKEN
    return output, tokens_in + tokens_out, round(cost, 6)
