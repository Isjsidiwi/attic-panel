'use strict';

// HWID validation — reversed from sumatra_1_orig.exe (Sumatracit V2 loader).
//
// The loader derives the HWID locally, it never asks the server for it:
//
//   MD5( itoa(wProcessorLevel + wProcessorRevision + 586)
//      + itoa(dwVolumeSerial)          <- GetVolumeInformationA("C:\\")
//      + itoa(dwDockInfo)              <- GetCurrentHwProfileA
//      + "SS-" + 6 bytes MAC)          <- GetAdaptersInfo, adapter pertama
//
// then POSTs `id=<hwid>` (form-urlencoded) to /api/v2/pb and expects one plain
// word back. Anything other than OK stops the loader before it injects.
//
// Verified on this machine: "49617223232271SS-4CEDFB6E7F2C" ->
// 7898bfd36f042b9395915ba7531863a3 (the HWID the loader prints).

const HWID_PATTERN = /^[0-9a-f]{8,64}$/;

const ANSWER = {
  ok: 'OK',
  notFound: 'HWID NOT FOUND',
  disabled: 'HWID DISABLED',
  expired: 'EXPIRED',
  invalid: 'INVALID HWID'
};

function normalize(raw) {
  const value = String(raw == null ? '' : raw).replace(/\s+/g, '').toLowerCase();
  return HWID_PATTERN.test(value) ? value : null;
}

// The order matters: the loader checks these in this sequence too.
function verdict(row, nowSec) {
  if (!row) return 'notFound';
  if (!row.active) return 'disabled';
  if (row.expires_at != null && row.expires_at <= nowSec) return 'expired';
  return 'ok';
}

module.exports = { ANSWER, normalize, verdict, HWID_PATTERN };
