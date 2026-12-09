/**
 * Google Apps Script untuk Sinkronisasi Buku Tamu Kemenag Kota Medan
 *
 * Cara pasang:
 * 1. Buka Google Spreadsheet Anda -> menu Extensions -> Apps Script
 * 2. Hapus kode default, paste seluruh kode ini, lalu Save
 * 3. Klik Deploy -> New deployment -> pilih tipe "Web app"
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Salin Web App URL dan masukkan ke .env.local sebagai GOOGLE_SHEETS_WEBHOOK_URL
 * 5. (Opsional) Ubah WEBHOOK_SECRET di bawah dan samakan dengan GOOGLE_SHEETS_WEBHOOK_SECRET di .env.local
 */

const SHEET_NAME = "Buku Tamu";
const WEBHOOK_SECRET = ""; // Opsional: isi string acak jika ingin proteksi tambahan

const HEADERS = [
  "ID",
  "Tanggal",
  "Jam",
  "Nama Tamu",
  "No HP",
  "Asal / Instansi",
  "Keperluan",
  "Diinput Oleh",
  "Firebase Synced",
  "Updated At",
];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function verifySecret(secret) {
  if (!WEBHOOK_SECRET) return true;
  return secret === WEBHOOK_SECRET;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function toRow(record) {
  return [
    record.id || "",
    record.tanggal || "",
    record.jam || "",
    record.nama_tamu || "",
    record.no_hp ? "'" + String(record.no_hp) : "",
    record.instansi || "",
    record.keperluan || "",
    record.diinput_oleh || "",
    record.firebaseSynced || "SYNCED",
    record.updatedAt || new Date().toISOString(),
  ];
}

function upsertRows(sheet, records) {
  const lastRow = sheet.getLastRow();
  const idToRow = {};

  if (lastRow > 1) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      const id = String(ids[i][0]).trim();
      if (id) idToRow[id] = i + 2;
    }
  }

  const rowsToAppend = [];
  let updated = 0;

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    if (!rec || !rec.id) continue;
    const rowData = toRow(rec);
    const existingRow = idToRow[String(rec.id).trim()];

    if (existingRow) {
      sheet.getRange(existingRow, 1, 1, HEADERS.length).setValues([rowData]);
      updated++;
    } else {
      rowsToAppend.push(rowData);
    }
  }

  if (rowsToAppend.length > 0) {
    sheet
      .getRange(sheet.getLastRow() + 1, 1, rowsToAppend.length, HEADERS.length)
      .setValues(rowsToAppend);
  }

  return { inserted: rowsToAppend.length, updated };
}

function deleteByIds(sheet, ids) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1 || !Array.isArray(ids) || ids.length === 0) {
    return { deleted: 0 };
  }

  const targetSet = {};
  for (let i = 0; i < ids.length; i++) {
    targetSet[String(ids[i]).trim()] = true;
  }

  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  let deleted = 0;

  // Loop dari bawah ke atas agar nomor baris tidak bergeser saat dihapus
  for (let i = values.length - 1; i >= 0; i--) {
    const rowId = String(values[i][0]).trim();
    if (targetSet[rowId]) {
      sheet.deleteRow(i + 2);
      deleted++;
    }
  }

  return { deleted };
}

function markRowsSynced(sheet, items) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1 || !Array.isArray(items) || items.length === 0) {
    return { updated: 0 };
  }

  const itemMap = {};
  for (let i = 0; i < items.length; i++) {
    itemMap[String(items[i].oldId).trim()] = items[i].newId;
  }

  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  let updated = 0;

  for (let i = 0; i < values.length; i++) {
    const currentId = String(values[i][0]).trim();
    if (itemMap[currentId]) {
      const rowNum = i + 2;
      sheet.getRange(rowNum, 1).setValue(itemMap[currentId]);
      sheet.getRange(rowNum, 9).setValue("SYNCED");
      sheet.getRange(rowNum, 10).setValue(new Date().toISOString());
      updated++;
    }
  }

  return { updated };
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (!verifySecret(body.secret)) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const sheet = getOrCreateSheet();
    const action = body.action;

    if (action === "upsert" && body.record) {
      const result = upsertRows(sheet, [body.record]);
      return jsonResponse({ ok: true, ...result });
    }

    if (action === "upsertBatch" && Array.isArray(body.records)) {
      const result = upsertRows(sheet, body.records);
      return jsonResponse({ ok: true, ...result });
    }

    if (action === "delete" && Array.isArray(body.ids)) {
      const result = deleteByIds(sheet, body.ids);
      return jsonResponse({ ok: true, ...result });
    }

    if (action === "markSynced" && Array.isArray(body.items)) {
      const result = markRowsSynced(sheet, body.items);
      return jsonResponse({ ok: true, ...result });
    }

    return jsonResponse({ ok: false, error: "Unknown action" });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doGet(e) {
  try {
    if (!verifySecret(e.parameter.secret)) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const sheet = getOrCreateSheet();
    const action = e.parameter.action;

    if (action === "getPending") {
      const lastRow = sheet.getLastRow();
      if (lastRow <= 1) {
        return jsonResponse({ ok: true, records: [] });
      }

      const data = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
      const pending = [];

      for (let i = 0; i < data.length; i++) {
        const row = data[i];
        if (String(row[8]).trim() === "PENDING") {
          pending.push({
            id: String(row[0]),
            tanggal: String(row[1]),
            jam: String(row[2]),
            nama_tamu: String(row[3]),
            no_hp: String(row[4]).replace(/^'/, ""),
            instansi: String(row[5]),
            keperluan: String(row[6]),
            diinput_oleh: String(row[7]),
          });
        }
      }

      return jsonResponse({ ok: true, records: pending });
    }

    return jsonResponse({ ok: true, message: "Google Sheets Webhook aktif" });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

