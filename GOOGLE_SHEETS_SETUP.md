# Google Sheets enquiry setup

The website's enquiry form is ready to save enquiries through a Google Apps Script web app. The spreadsheet ID from the link you supplied is configured in the receiver. The form does not send anything to the sheet until you deploy the receiver and connect its URL.

1. Make sure the Google account that deploys the script has edit access to your Bhagwan Motors sheet.
2. Open **Extensions → Apps Script** and paste the contents of [`google-sheets/Code.gs`](./google-sheets/Code.gs).
3. Choose **Deploy → New deployment → Web app**. Set **Execute as** to your account and grant access when Google prompts you. To accept website submissions, set **Who has access** to **Anyone**.
4. Copy the deployed web-app URL ending in `/exec` into `googleSheetsWebAppUrl` in [`script.js`]. Do not put a Google password, service-account key, or other secret in the website.
5. Submit a test enquiry and confirm a row appears in the `Enquiries` tab. Keep the sheet private to the garage team.

The public web-app URL can accept submissions from anyone. The receiver validates required fields, limits field lengths, ignores a hidden honeypot field, and briefly suppresses repeat submissions from the same phone number. Review the sheet regularly and redeploy the Apps Script if its code changes.
