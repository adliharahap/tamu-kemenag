/**
 * Client helpers untuk sinkronisasi data tamu ke Google Spreadsheet melalui /api/sheets.
 */

export async function syncGuestToSheet(record) {
  try {
    const res = await fetch("/api/sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "upsert", record }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data.ok);
  } catch {
    return false;
  }
}

export async function syncGuestsBatchToSheet(records) {
  if (!Array.isArray(records) || records.length === 0) return { ok: true, inserted: 0, updated: 0 };
  const res = await fetch("/api/sheets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "upsertBatch", records }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || "Gagal sinkronisasi batch ke Google Spreadsheet");
  }
  return data;
}

export async function deleteGuestsFromSheet(ids) {
  if (!Array.isArray(ids) || ids.length === 0) return true;
  try {
    const res = await fetch("/api/sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", ids }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data.ok);
  } catch {
    return false;
  }
}

export async function fetchPendingFromSheet() {
  const res = await fetch("/api/sheets?action=getPending", { method: "GET" });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || "Gagal mengambil data pending dari Google Spreadsheet");
  }
  return data.records || [];
}

export async function markSheetRowsSynced(items) {
  if (!Array.isArray(items) || items.length === 0) return true;
  const res = await fetch("/api/sheets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "markSynced", items }),
  });
  const data = await res.json();
  return Boolean(res.ok && data.ok);
}

