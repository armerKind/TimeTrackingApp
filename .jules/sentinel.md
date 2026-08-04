## 2024-08-01 - Missing Content Security Policy and Navigation Restrictions in Electron
**Vulnerability:** The application was missing a Content Security Policy (CSP) in `src/index.html` and lacked event listeners to prevent unhandled navigations and window creations in `main.js`.
**Learning:** By default, Electron lacks a strict CSP if not explicitly defined and will process arbitrary URLs and window opens if `will-navigate` or `setWindowOpenHandler` are not restricted. Although `nodeIntegration: false` and `contextIsolation: true` were set, missing CSP combined with unhandled navigations provides XSS avenues and can lead to opening external unverified resources or potentially reading local files inadvertently if an XSS attack occurs.
**Prevention:** Always enforce a strict CSP in the renderer HTML file (e.g. `default-src 'self'`) and globally listen to the `app.on('web-contents-created')` event to block `will-navigate` and deny unexpected `setWindowOpenHandler` requests.

## 2025-05-18 - [Insecure Error Handling in Electron IPC]
**Vulnerability:** Electron IPC handlers using `ipcMain.handle` directly passed unhandled database and other runtime exceptions (which may contain internal file paths like SQLite schemas and sensitive stack traces) to the renderer process.
**Learning:** This exposes sensitive backend environment paths and implementation details to the client-side renderer process.
**Prevention:** Implement a secure error-handling wrapper around IPC handlers to catch underlying errors and throw a generic error object (e.g., `new Error('An internal error occurred during the IPC operation')`) back to the frontend instead.
## 2025-02-14 - Fix CSV Injection (Formula Injection) vulnerability
**Vulnerability:** The application was vulnerable to CSV Formula Injection in the `exportData` function, where user-controlled project names were directly exported into CSV format without sanitization. An attacker could name a project with a leading formula character (e.g., `=`, `+`, `-`, `@`) which could lead to arbitrary command execution when opened in Excel.
**Learning:** We must not assume data is safe simply because we export to a simple format like CSV. Formula execution in spreadsheet software presents a major risk for CSV exports.
**Prevention:** Always sanitize fields mapped from user inputs to CSV format. A simple prefix of a single quote (`'`) to inputs starting with formula trigger characters effectively mitigates this vulnerability.
