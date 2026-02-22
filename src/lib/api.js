const API_BASE = "/api";

function getToken() {
  if (typeof window === "undefined") return null;
  return window.__gymToken || localStorage.getItem("gymToken") || null;
}

export function setToken(token) {
  if (typeof window !== "undefined") {
    window.__gymToken = token;
    localStorage.setItem("gymToken", token);
  }
}

export function clearToken() {
  if (typeof window !== "undefined") {
    window.__gymToken = null;
    localStorage.removeItem("gymToken");
  }
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Erreur ${res.status}`);
  }
  return data;
}

// ─── Auth ────────────────────────────────────────────────────
export async function login(email, password) {
  const data = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  return data;
}

export async function register(name, email, password) {
  const data = await apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
  return data;
}

export async function getMe() {
  return apiFetch("/auth/me");
}

// ─── Workouts ────────────────────────────────────────────────
export async function getWorkouts(userId) {
  const params = userId ? `?userId=${userId}` : "";
  return apiFetch(`/workouts${params}`);
}

export async function createWorkout(workout) {
  return apiFetch("/workouts", {
    method: "POST",
    body: JSON.stringify(workout),
  });
}

export async function updateWorkout(id, workout) {
  return apiFetch(`/workouts/${id}`, {
    method: "PUT",
    body: JSON.stringify(workout),
  });
}

export async function deleteWorkout(id) {
  return apiFetch(`/workouts/${id}`, { method: "DELETE" });
}

export async function getLastPerformance(exerciseName) {
  return apiFetch(`/workouts/last-performance?exercise=${encodeURIComponent(exerciseName)}`);
}

// ─── Templates ──────────────────────────────────────────────
export async function getTemplates() {
  return apiFetch("/templates");
}

export async function createTemplate(template) {
  return apiFetch("/templates", { method: "POST", body: JSON.stringify(template) });
}

export async function updateTemplate(id, template) {
  return apiFetch(`/templates/${id}`, { method: "PUT", body: JSON.stringify(template) });
}

export async function deleteTemplate(id) {
  return apiFetch(`/templates/${id}`, { method: "DELETE" });
}

export async function assignTemplate(id, clientIds) {
  return apiFetch(`/templates/${id}/assign`, { method: "POST", body: JSON.stringify({ clientIds }) });
}

export async function unassignTemplate(id, clientId) {
  return apiFetch(`/templates/${id}/assign`, { method: "DELETE", body: JSON.stringify({ clientId }) });
}

export async function getAssignedTemplates() {
  return apiFetch("/templates/assigned");
}

// ─── Exercise Media (ExerciseDB) ────────────────────────────
export async function getExerciseMedia(name) {
  return apiFetch(`/exercises/media?name=${encodeURIComponent(name)}`);
}

export async function getExerciseMediaBatch(names) {
  const encoded = names.map((n) => encodeURIComponent(n)).join(",");
  return apiFetch(`/exercises/media?names=${encoded}`);
}

// ─── Admin ───────────────────────────────────────────────────
export async function getUsers() {
  return apiFetch("/admin/users");
}

export async function updateUser(userId, data) {
  return apiFetch("/admin/users", {
    method: "PATCH",
    body: JSON.stringify({ userId, ...data }),
  });
}

export async function deleteUser(userId) {
  return apiFetch(`/admin/users?userId=${userId}`, { method: "DELETE" });
}

// ─── Coach ───────────────────────────────────────────────────
export async function getClients() {
  return apiFetch("/coach/clients");
}

// ─── Body Measurements ──────────────────────────────────────
export async function getMeasurements() {
  return apiFetch("/measurements");
}

export async function createMeasurement(data) {
  return apiFetch("/measurements", { method: "POST", body: JSON.stringify(data) });
}

export async function updateMeasurement(id, data) {
  return apiFetch(`/measurements/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export async function deleteMeasurement(id) {
  return apiFetch(`/measurements/${id}`, { method: "DELETE" });
}
