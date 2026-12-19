const SPREADSHEET_ID = "1nfB6m5LkfMxN9XjSuIe9lmJlxOKwPSn_1B_QnGMrpQU";
const SHEET_NAME = "Enquiries";

function doPost(e) {
  const parameters = e && e.parameter ? e.parameter : {};

  if (String(parameters.website || "").trim()) {
    return response_("success");
  }

  const lead = {
    name: cleanField_(parameters.name, 100),
    phone: cleanField_(parameters.phone, 24),
    vehicle: cleanField_(parameters.vehicle, 100),
    service: cleanField_(parameters.service, 100),
    message: cleanField_(parameters.message, 1000)
  };
  const phoneDigits = lead.phone.replace(/\D/g, "");

  if (!lead.name || !lead.service || phoneDigits.length < 7 || phoneDigits.length > 15) {
    return response_("error");
  }

  if (!SPREADSHEET_ID) {
    console.error("Set SPREADSHEET_ID before deploying the enquiry receiver.");
    return response_("error");
  }

  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, phoneDigits)
    .map(function (byte) {
      return ("0" + (byte & 255).toString(16)).slice(-2);
    })
    .join("");
  const cache = CacheService.getScriptCache();
  const cacheKey = "recent-enquiry:" + digest;

  if (cache.get(cacheKey)) {
    return response_("duplicate");
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return response_("error");
  }

  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(SHEET_NAME);
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Submitted at", "Name", "Phone", "Vehicle", "Service", "Message", "Source"]);
      sheet.setFrozenRows(1);
    }

    const nextRow = sheet.getLastRow() + 1;
    sheet.getRange(nextRow, 2, 1, 6).setNumberFormat("@");
    sheet.getRange(nextRow, 1, 1, 7).setValues([[
      new Date(),
      lead.name,
      lead.phone,
      lead.vehicle,
      lead.service,
      lead.message,
      "Bhagwan Motors website"
    ]]);
    cache.put(cacheKey, "1", 60);
    return response_("success");
  } catch (error) {
    console.error("Unable to save website enquiry: " + error.message);
    return response_("error");
  } finally {
    lock.releaseLock();
  }
}

function cleanField_(value, maxLength) {
  return String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

function response_(status) {
  const output = HtmlService.createHtmlOutput(
    '<!doctype html><html><body><script>' +
      'window.parent.postMessage({type:"bhagwan-enquiry",status:"' + status + '"},"*");' +
      '</script></body></html>'
  );
  return output.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
