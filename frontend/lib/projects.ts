import { API_BASE_URL } from "./utils";

export async function fetchProjects(filters: any = {}) {
  const params = new URLSearchParams();
  if (filters.domain) params.append("domain", filters.domain);
  if (filters.difficulty) params.append("difficulty", filters.difficulty);
  if (filters.status) params.append("status", filters.status);
  if (filters.search) params.append("search", filters.search);
  if (filters.owner_id) params.append("owner_id", filters.owner_id);

  const res = await fetch(`${API_BASE_URL}/api/projects?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch projects");
  return res.json();
}

export async function fetchProjectById(projectId: string | number) {
  const res = await fetch(`${API_BASE_URL}/api/projects/${projectId}`);
  if (!res.ok) throw new Error("Failed to fetch project details");
  return res.json();
}

export async function createProject(project: any) {
  const res = await fetch(`${API_BASE_URL}/api/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(project),
  });
  if (!res.ok) throw new Error("Failed to create project");
  return res.json();
}

export async function updateProject(projectId: string | number, project: any) {
  const res = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(project),
  });
  if (!res.ok) throw new Error("Failed to update project");
  return res.json();
}

export async function deleteProject(projectId: string | number) {
  const res = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete project");
  return res.json();
}

export async function requestJoinProject(projectId: string | number, studentUsn: string, message: string = "") {
  const res = await fetch(`${API_BASE_URL}/api/projects/${projectId}/join`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ student_usn: studentUsn, message }),
  });
  if (!res.ok) throw new Error("Failed to request join project");
  return res.json();
}
