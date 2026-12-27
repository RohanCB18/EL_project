import { API_BASE_URL } from "./utils";

export async function fetchStudentDashboard(usn: string) {
  const res = await fetch(`${API_BASE_URL}/api/matchmaking/dashboard/${usn}`);
  if (!res.ok) throw new Error("Failed to fetch student dashboard");
  return res.json();
}

export async function fetchStudentMatches(usn: string, filters: any = {}) {
  const params = new URLSearchParams();
  if (filters.branch) params.append("branch", filters.branch);
  if (filters.year) params.append("year", filters.year);
  if (filters.domain) params.append("domain", filters.domain);
  if (filters.min_score) params.append("min_score", String(filters.min_score));
  if (filters.limit) params.append("limit", String(filters.limit));

  const res = await fetch(`${API_BASE_URL}/api/matchmaking/teammates/${usn}?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch teammate matches");
  return res.json();
}

export async function exploreStudents(filters: any = {}) {
  const params = new URLSearchParams();
  if (filters.branch) params.append("branch", filters.branch);
  if (filters.year) params.append("year", filters.year);
  if (filters.search) params.append("search", filters.search);
  if (filters.looking_for_teammates) params.append("looking_for_teammates", "true");

  const res = await fetch(`${API_BASE_URL}/api/matchmaking/explore?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to search students");
  return res.json();
}

export async function sendCollaborationRequest(data: {
  sender_usn: string;
  receiver_usn: string;
  project_id?: number | null;
  type?: string;
  message?: string;
  compatibility_score?: number;
}) {
  const res = await fetch(`${API_BASE_URL}/api/matchmaking/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to send request");
  return res.json();
}

export async function fetchCollaborationRequests(usn: string) {
  const res = await fetch(`${API_BASE_URL}/api/matchmaking/requests/${usn}`);
  if (!res.ok) throw new Error("Failed to fetch requests");
  return res.json();
}

export async function respondToCollaborationRequest(requestId: number, status: "accepted" | "rejected") {
  const res = await fetch(`${API_BASE_URL}/api/matchmaking/request/${requestId}/respond`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Failed to respond to request");
  return res.json();
}

export async function toggleSavedItem(studentUsn: string, itemType: string, itemId: string | number) {
  const res = await fetch(`${API_BASE_URL}/api/matchmaking/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ student_usn: studentUsn, item_type: itemType, item_id: String(itemId) }),
  });
  if (!res.ok) throw new Error("Failed to toggle saved item");
  return res.json();
}

export async function updateStudentSettings(usn: string, settings: { is_visible_for_matching?: boolean; is_looking_for_teammates?: boolean }) {
  const res = await fetch(`${API_BASE_URL}/api/matchmaking/student/${usn}/settings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
  if (!res.ok) throw new Error("Failed to update student settings");
  return res.json();
}
