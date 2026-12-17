const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(
  /\/+$/,
  ""
);

async function request(path, { method = "GET", body, signal } = {}) {
  const headers = {};
  const init = {
    method,
    headers,
    signal,
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${path}`, init);

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await response.json();
  } else {
    const text = await response.text();
    payload = text ? { error: text } : null;
  }

  if (!response.ok) {
    const message =
      payload && typeof payload.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

export function fetchBooks(params = {}, signal) {
  const searchParams = new URLSearchParams();

  if (params.genre) searchParams.set("genre", params.genre);
  if (params.read !== undefined && params.read !== "") {
    searchParams.set("read", String(params.read));
  }
  if (params.q && params.q.trim() !== "") {
    searchParams.set("q", params.q.trim());
  }
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.order) searchParams.set("order", params.order);
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.page) searchParams.set("page", String(params.page));

  const queryString = searchParams.toString();
  const path = queryString ? `/api/books?${queryString}` : "/api/books";
  return request(path, { signal });
}

export function fetchStats(signal) {
  return request("/api/stats", { signal });
}

export function createBook(bookData) {
  return request("/api/books", {
    method: "POST",
    body: bookData,
  });
}

export function replaceBook(id, bookData) {
  return request(`/api/books/${id}`, {
    method: "PUT",
    body: bookData,
  });
}

export function patchBook(id, partialData) {
  return request(`/api/books/${id}`, {
    method: "PATCH",
    body: partialData,
  });
}

export function deleteBook(id) {
  return request(`/api/books/${id}`, {
    method: "DELETE",
  });
}