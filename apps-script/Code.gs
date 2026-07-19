// Digiflo file storage — Google Apps Script web app
// Runs as your Google account, saves note files into a "Digiflo Notes" folder in Drive (15 GB free).
// Verifies the uploader's Digiflo sign-in (Supabase token) before accepting uploads or deletes.

const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co'; // fill in before pasting into script.google.com
const SUPABASE_KEY = 'sb_publishable_YOUR_KEY';          // fill in before pasting into script.google.com
const FOLDER_NAME = 'Digiflo Notes';

function doGet() {
  return json_({ ok: true, service: 'digiflo-drive' });
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const user = getUser_(req.token);
    if (!user) return json_({ error: 'Sign in required' });

    if (req.action === 'upload') {
      const bytes = Utilities.base64Decode(req.data);
      const blob = Utilities.newBlob(bytes, req.mimeType || 'application/octet-stream',
        String(req.filename || 'file').replace(/[^a-zA-Z0-9 ._()-]/g, '_'));
      const file = getFolder_().createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return json_({ id: file.getId() });
    }

    if (req.action === 'delete') {
      if (!canDelete_(req.token, user, req.fileId)) return json_({ error: 'Forbidden' });
      DriveApp.getFileById(req.fileId).setTrashed(true);
      return json_({ ok: true });
    }

    return json_({ error: 'Unknown action' });
  } catch (err) {
    return json_({ error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getFolder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function getUser_(token) {
  if (!token) return null;
  const res = UrlFetchApp.fetch(SUPABASE_URL + '/auth/v1/user', {
    headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + token },
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) return null;
  return JSON.parse(res.getContentText());
}

function canDelete_(token, user, fileId) {
  if (!fileId) return false;
  const headers = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + token };
  // Is the caller the uploader of this file?
  const noteRes = UrlFetchApp.fetch(
    SUPABASE_URL + '/rest/v1/notes?file_path=eq.' + encodeURIComponent(fileId) + '&select=uploader_id',
    { headers: headers, muteHttpExceptions: true });
  if (noteRes.getResponseCode() === 200) {
    const rows = JSON.parse(noteRes.getContentText());
    if (rows.length && rows[0].uploader_id === user.id) return true;
  }
  // Or an admin?
  const roleRes = UrlFetchApp.fetch(
    SUPABASE_URL + '/rest/v1/profiles?id=eq.' + user.id + '&select=role',
    { headers: headers, muteHttpExceptions: true });
  if (roleRes.getResponseCode() === 200) {
    const rows = JSON.parse(roleRes.getContentText());
    if (rows.length && (rows[0].role === 'admin' || rows[0].role === 'moderator')) return true;
  }
  return false;
}
