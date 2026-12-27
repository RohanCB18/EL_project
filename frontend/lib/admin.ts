import { API_BASE_URL } from "./utils";

export async function fetchAdminOverview() {
  const res = await fetch(`${API_BASE_URL}/api/admin/overview`);
  if (!res.ok) throw new Error("Failed to fetch admin overview");
  return res.json();
}

export async function fetchAdminClusters() {
  const res = await fetch(`${API_BASE_URL}/api/admin/clusters`);
  if (!res.ok) throw new Error("Failed to fetch clusters");
  return res.json();
}

export async function recomputeClusters(k: number = 6) {
  const res = await fetch(`${API_BASE_URL}/api/admin/recluster`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ k }),
  });
  if (!res.ok) throw new Error("Failed to recluster");
  return res.json();
}

export async function formIntelligentTeams(params: any) {
  const res = await fetch(`${API_BASE_URL}/api/admin/form-teams`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Failed to form teams");
  return res.json();
}

export async function saveFinalizedTeam(team: any) {
  const res = await fetch(`${API_BASE_URL}/api/admin/save-team`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(team),
  });
  if (!res.ok) throw new Error("Failed to save team");
  return res.json();
}

export async function fetchSavedTeams() {
  const res = await fetch(`${API_BASE_URL}/api/admin/saved-teams`);
  if (!res.ok) throw new Error("Failed to fetch saved teams");
  return res.json();
}

export async function fetchSkillAnalytics() {
  const res = await fetch(`${API_BASE_URL}/api/admin/skill-analytics`);
  if (!res.ok) throw new Error("Failed to fetch skill analytics");
  return res.json();
}

export async function fetchEcosystemAnalytics() {
  const res = await fetch(`${API_BASE_URL}/api/admin/ecosystem-analytics`);
  if (!res.ok) throw new Error("Failed to fetch ecosystem analytics");
  return res.json();
}

export async function fetchCampusAiInsights() {
  const res = await fetch(`${API_BASE_URL}/api/admin/ai-insights`);
  if (!res.ok) throw new Error("Failed to fetch campus AI insights");
  return res.json();
}

export async function fetchEmergingCommunities() {
  const res = await fetch(`${API_BASE_URL}/api/admin/emerging-communities`);
  if (!res.ok) throw new Error("Failed to fetch emerging communities");
  return res.json();
}

export async function fetchAdminStudents(filters: any = {}) {
  const params = new URLSearchParams();
  if (filters.branch) params.append("branch", filters.branch);
  if (filters.year) params.append("year", filters.year);
  if (filters.search) params.append("search", filters.search);
  if (filters.looking_for_teammates !== undefined) params.append("looking_for_teammates", String(filters.looking_for_teammates));

  const res = await fetch(`${API_BASE_URL}/api/admin/students?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch student list");
  return res.json();
}

export async function postAnnouncement(title: string, content: string, category: string = "general") {
  const res = await fetch(`${API_BASE_URL}/api/admin/announcements`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content, category }),
  });
  if (!res.ok) throw new Error("Failed to post announcement");
  return res.json();
}

export async function fetchAnnouncements() {
  const res = await fetch(`${API_BASE_URL}/api/admin/announcements`);
  if (!res.ok) throw new Error("Failed to fetch announcements");
  return res.json();
}
