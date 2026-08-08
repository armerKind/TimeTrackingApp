## 2024-08-01 - Missing Content Security Policy and Navigation Restrictions in Electron
**Vulnerability:** The application was missing a Content Security Policy (CSP) in `src/index.html` and lacked event listeners to prevent unhandled navigations and window creations in `main.js`.
**Learning:** By default, Electron lacks a strict CSP if not explicitly defined and will process arbitrary URLs and window opens if `will-navigate` or `setWindowOpenHandler` are not restricted. Although `nodeIntegration: false` and `contextIsolation: true` were set, missing CSP combined with unhandled navigations provides XSS avenues and can lead to opening external unverified resources or potentially reading local files inadvertently if an XSS attack occurs.
**Prevention:** Always enforce a strict CSP in the renderer HTML file (e.g. `default-src 'self'`) and globally listen to the `app.on('web-contents-created')` event to block `will-navigate` and deny unexpected `setWindowOpenHandler` requests.

## 2025-05-18 - [Insecure Error Handling in Electron IPC]
**Vulnerability:** Electron IPC handlers using `ipcMain.handle` directly passed unhandled database and other runtime exceptions (which may contain internal file paths like SQLite schemas and sensitive stack traces) to the renderer process.
**Learning:** This exposes sensitive backend environment paths and implementation details to the client-side renderer process.
**Prevention:** Implement a secure error-handling wrapper around IPC handlers to catch underlying errors and throw a generic error object (e.g., `new Error('An internal error occurred during the IPC operation')`) back to the frontend instead.
## 2025-05-18 - [CSV Injection Vulnerability in Export]
**Vulnerability:** The CSV export function did not sanitize project names or other fields, making it vulnerable to CSV injection (CWE-1236) if an attacker crafted a project name starting with special formula characters (e.g., `=`, `+`, `-`, `@`).
**Learning:** Even internal data that is user-controlled (like project names) can be weaponized when exported to a format like CSV which is commonly opened in spreadsheet software that executes formulas.
**Prevention:** Always escape CSV fields by prepending a single quote to strings that begin with formula characters and ensure proper quoting/escaping of double quotes and commas within the field.
## 2025-05-18 - [Context Isolation Bypass via IPC Event]
**Vulnerability:** The IPC renderer setup in `preload.js` was passing the complete callback arguments including the `event` object directly to the renderer process via `ipcRenderer.on`.
**Learning:** Passing the Electron `IpcRendererEvent` object exposes the `event.sender` (which is the `ipcRenderer` instance) directly to the renderer context. This allows a potentially compromised renderer to bypass `contextIsolation` and send unmediated IPC messages back to the main process.
**Prevention:** Always intercept IPC callbacks in the preload script to strip or nullify the `event` object before forwarding the actual payload arguments to the renderer's callback (e.g., `(_event, ...args) => callback(null, ...args)`).
