import { API_BASE_URL } from "./utils";

export async function fetchStudentProfile(usn: string) {
  const res = await fetch(`${API_BASE_URL}/api/student/${usn}`);
  if (!res.ok) throw new Error("Failed to fetch student profile");
  return res.json();
}

export async function upsertStudentProfile(profile: any) {
  const res = await fetch(`${API_BASE_URL}/api/student/profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const detailMsg = data?.detail ? ` (${data.detail})` : "";
    throw new Error((data?.error || data?.message || (typeof data === "string" ? data : null) || "Failed to save profile") + detailMsg);
  }

  return data;
}

export async function toggleStudentVisibility(usn: string, is_visible: boolean) {
  const res = await fetch(
    `${API_BASE_URL}/api/matchmaking/student/${usn}/settings`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_visible_for_matching: is_visible }),
    }
  );

  if (!res.ok) {
    throw new Error("Failed to update visibility");
  }

  return res.json();
}
