import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export interface AnalyzeResponse {
  company_id: number;
  company_name: string | null;
  linkedin_url: string;
  last_scraped_at: string | null;
  from_cache: boolean;
  style_guide: { id: number; guide_json: string; generated_at: string; llm_model: string };
  posts: PostCard[];
}

export interface PostCard {
  id: number;
  post_text: string;
  post_url: string | null;
  posted_at: string | null;
  fetched_at: string;
}

export interface GenerateResponse {
  id: number;
  output_text: string;
  tokens_used: number;
  cost_estimate: number;
  created_at: string;
}

export interface UsageStats {
  total_proxycurl_calls: number;
  total_proxycurl_cost: number;
  total_llm_tokens: number;
  total_llm_cost: number;
  total_cost: number;
  entries: {
    id: number;
    action_type: string;
    credits_or_tokens: number;
    cost: number;
    timestamp: string;
  }[];
}

export const analyzeCompany = (linkedin_url: string) =>
  api.post<AnalyzeResponse>("/companies/analyze", { linkedin_url }).then((r) => r.data);

export const generatePost = (company_id: number, user_input: string) =>
  api.post<GenerateResponse>("/posts/generate", { company_id, user_input }).then((r) => r.data);

export const getUsageStats = () =>
  api.get<UsageStats>("/usage/stats").then((r) => r.data);
