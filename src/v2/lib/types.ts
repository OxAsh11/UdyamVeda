export type Scheme = {
  id: string; slug: string; page_path: string; name: string; short_name: string | null;
  summary: string | null; description: string | null; category: string; benefit_type: string | null;
  benefit_amount: string | null; authority: string | null; coverage: string; state: string | null;
  status: string; is_rolling: boolean; opens_at: string | null; closes_at: string | null;
  official_url: string | null; apply_url: string | null; source_name: string | null;
  last_verified_at: string | null; last_checked_at?: string | null; last_changed_at?: string | null;
  content_hash?: string | null; verification_status?: string | null;
  seo_title: string | null; seo_description: string | null;
  tags: string[]; is_published: boolean;
  who_can_apply?: string[]; benefits?: string[]; how_to_apply?: string[];
  documents?: { name: string; note?: string }[]; faqs?: { q: string; a: string }[];
  funding_details?: string | null; selection_process?: string | null;
};
export type SchemeFilters = { q?: string; category?: string; status?: string; coverage?: string; benefit_type?: string; authority?: string; sector?: string; state?: string; deadline?: string; sort?: string; topic?: string };

export type ApplicationStatus = "started" | "submitted" | "approved" | "rejected";

export type Application = {
  id: string;
  user_id: string;
  scheme_name: string;
  scheme_slug: string | null;
  official_url: string | null;
  status: ApplicationStatus;
  notes: string | null;
  business_id?: string | null;
  created_at?: string;
  updated_at: string;
};

export type ApplicationTask = {
  id: string;
  application_id: string;
  label: string;
  done: boolean;
  sort_order: number;
};

export type ApplicationWithTasks = Application & { tasks: ApplicationTask[] };

export type Article = {
  id: string;
  slug: string;
  title: string;
  type: 'guide' | 'news';
  summary: string | null;
  body: string | null;
  source: string | null;
  source_url: string | null;
  tags: string[];
  category: string | null;
  published_at: string | null;
  last_verified_at: string | null;
  generated_by: 'human' | 'ai' | 'api';
  status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
};

export type QuestionOption = { value: string; label: string };

export type Question = {
  id: string;
  key: string;
  section: "business" | "founder" | "finances" | "goals";
  question: string;
  input_type: "single_select" | "multi_select" | "text" | "boolean";
  options: QuestionOption[] | null;
  is_required: boolean;
  sort_order: number;
  depends_on: { key: string; value: string } | null;
};

export type Profile = {
  id: string;
  full_name: string | null;
  active_business_id: string | null;
  created_at?: string;
  updated_at?: string;
};

export type Business = {
  id: string;
  user_id: string;
  business_name: string | null;
  sector: string | null;
  stage: string | null;
  state: string | null;
  district: string | null;
  founder_type: string | null;
  entity_type: string | null;
  initial_capital: string | null;
  employee_count: string | null;
  intent: string | null;
  has_gst: string | null;
  has_udyam: string | null;
  onboarding_done: boolean;
  is_default: boolean;
  compliance_done: string[];
  created_at?: string;
  updated_at?: string;
};
