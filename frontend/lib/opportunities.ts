import { API_BASE_URL } from "./utils";

export async function fetchOpportunities(filters: any = {}) {
  const params = new URLSearchParams();
  if (filters.type) params.append("type", filters.type);
  if (filters.domain) params.append("domain", filters.domain);
  if (filters.search) params.append("search", filters.search);
  if (filters.active_only) params.append("active_only", "true");

  const url = `${API_BASE_URL}/api/opportunities?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch opportunities");
  return res.json();
}

export async function fetchOpportunityById(id: string | number) {
  const res = await fetch(`${API_BASE_URL}/api/opportunities/${id}`);
  if (!res.ok) throw new Error("Failed to fetch opportunity");
  return res.json();
}

export async function applyToOpportunity(id: string | number, studentUsn: string, notes: string = "") {
  const res = await fetch(`${API_BASE_URL}/api/opportunities/${id}/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ student_usn: studentUsn, notes }),
  });
  if (!res.ok) throw new Error("Failed to apply");
  return res.json();
}

export async function fetchStudentApplications(usn: string) {
  const res = await fetch(`${API_BASE_URL}/api/opportunities/applied/${usn}`);
  if (!res.ok) throw new Error("Failed to fetch applications");
  return res.json();
}
