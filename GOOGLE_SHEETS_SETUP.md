# Google Sheets enquiry setup

The website's enquiry form saves submissions through the Bhagwan Motors Google Apps Script web app. The Apps Script is bound to the supplied spreadsheet, which receives rows in an `Enquiries` tab. After a successful save, the web app sends a confirmation to the website so the customer sees a success message.

The deployed web-app URL is configured in [`script.js`](./script.js). If you update the Apps Script, create a new deployment version and update this URL if Google changes it. Do not put a Google password, service-account key, or other secret in the website.

The public web-app URL can accept submissions from anyone. The receiver validates required fields, limits field lengths, ignores a hidden honeypot field, and briefly suppresses repeat submissions from the same phone number. Keep the sheet private to the garage team and review submissions regularly.
