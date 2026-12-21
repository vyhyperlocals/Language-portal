# Free email to learners with Google

The site can send its emails (tutor replies, speaking feedback) through a small Google Apps Script that belongs to
a Gmail account. It is free, needs no domain setup and no server. Limits (Google's, as of writing): about 100
recipients a day on a normal Gmail account, about 1,500 a day on Google Workspace. Emails come *from* that Gmail
address, with the sender name "Hindi Universe Live".

## One-time setup (about 5 minutes)

1. Sign in to the Google account that should be the sender. Open <https://script.google.com> and choose **New project**.
2. Delete the sample code and paste the script below. Replace `PASTE_THE_TOKEN_HERE` with the token you were given.
3. Press **Save**. In the function list at the top choose `authorize`, press **Run**, and allow the permission
   (Google warns the app is unverified because you wrote it yourself: choose Advanced, then Go to project).
4. Choose **Deploy → New deployment → type: Web app**. Set **Execute as: Me** and **Who has access: Anyone**.
   Press Deploy and copy the **Web app URL** (it ends in `/exec`).
5. Give that URL to whoever maintains the site. It is stored as the Worker secret `GOOGLE_MAIL_URL`.
6. Open **Admin → Email check** on the site and press **Send me a test email**.

## The script

```js
const TOKEN = 'PASTE_THE_TOKEN_HERE';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.token !== TOKEN) return out({ ok: false, error: 'unauthorized' });
    if (!d.to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.to)) return out({ ok: false, error: 'bad recipient' });
    MailApp.sendEmail({
      to: d.to,
      subject: String(d.subject || '').slice(0, 200),
      body: String(d.text || ''),
      htmlBody: d.html || undefined,
      name: d.name || 'Hindi Universe Live',
    });
    return out({ ok: true, remaining: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor to grant permission to send mail.
function authorize() {
  MailApp.sendEmail(Session.getActiveUser().getEmail(), 'Hindi Universe Live email is ready', 'Permission granted.');
}
```

## Notes
- The token is a shared password between the site and the script. If it ever leaks, replace it in both places.
- If you later edit the script, use **Deploy → Manage deployments → Edit → New version** so the same URL keeps working.
- When the daily limit is reached, emails fail quietly until the next day. In-app notifications are unaffected.
