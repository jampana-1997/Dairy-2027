# My Personal Diary 2027 — Website

## Included
- `Code.gs` — Google Apps Script backend connected to your spreadsheet.
- `Index.html` — responsive diary website (desktop + mobile).

## Connect it to your Google Sheet
1. Open your Google Sheet:
   https://docs.google.com/spreadsheets/d/14nisZQtZG_Ojy5LmDFp8z7TdSlPlMqZw/edit
2. In the sheet, choose **Extensions → Apps Script**.
3. Replace the contents of `Code.gs` with the supplied `Code.gs`.
4. In Apps Script, click **+ → HTML**, name the file exactly `Index`, and paste `Index.html`.
5. Save the project.
6. Click **Deploy → New deployment → Web app**.
7. Set **Execute as: Me** and **Who has access: Only myself**. This keeps the web app restricted to your Google account; do not choose anyone/anonymous for a private diary.
8. Click Deploy and approve Google's requested permissions. Open the generated web app URL.

## First run
The app creates these tabs if they do not exist: Daily Diary, Finance Tracker, Health Tracker, Learning & Career, Important Events, Photos & Memories, Reminders, Goals 2027.
Existing tabs and data are not deleted. If a tab with one of these names already exists, the script leaves its current header row unchanged; check that its first row matches the columns in `Code.gs` before using it.

## Privacy and backups
- Access is controlled by the web app deployment setting, not by a password stored in browser JavaScript.
- Keep the spreadsheet private. Do not publish it to the web.
- Use Google Drive version history or make periodic copies as backups.
- Photo links point to files in your Drive; keep those files private too.

## Current limitations
- Reminders are stored in the Sheet; this starter version does not send push notifications or create Google Calendar alerts.
- Photos are added as Google Drive links rather than uploaded directly through the page.
- This project has not been deployed into your Google account. You must complete the deployment steps above.
