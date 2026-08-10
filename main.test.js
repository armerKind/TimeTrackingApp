
jest.mock('electron-updater', () => ({
  autoUpdater: {
    checkForUpdates: jest.fn().mockResolvedValue(undefined),
    on: jest.fn(),
    quitAndInstall: jest.fn(),
    autoDownload: true,
    autoInstallOnAppQuit: true
  }
}));
const { ipcMain } = require('electron');
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Mock external modules
jest.mock('fs');
jest.mock('path', () => ({
  join: jest.fn((...args) => args.join('/'))
}));
jest.mock('electron', () => {
  const handlers = {};
  return {
    app: {
      getPath: jest.fn().mockReturnValue('/mock/path'),
      whenReady: jest.fn().mockResolvedValue(),
      getVersion: jest.fn().mockReturnValue('1.0.3'),
      isPackaged: true,
      setAppUserModelId: jest.fn(),
      on: jest.fn(),
      exit: jest.fn(),
      quit: jest.fn()
    },
    BrowserWindow: jest.fn().mockImplementation(() => ({
      loadFile: jest.fn(),
      once: jest.fn(),
      show: jest.fn(),
      setMenuBarVisibility: jest.fn(),
      webContents: {
        once: jest.fn(),
        send: jest.fn(),
        executeJavaScript: jest.fn()
      },
      isDestroyed: jest.fn().mockReturnValue(false)
    })),
    globalShortcut: {
      register: jest.fn().mockReturnValue(true),
      unregisterAll: jest.fn()
    },
    ipcMain: {
      handle: jest.fn((channel, handler) => {
        handlers[channel] = handler;
      }),
      handlers
    },
    Notification: Object.assign(jest.fn(), {
      isSupported: jest.fn().mockReturnValue(true)
    })
  };
});

const mockRun = jest.fn();
const mockAll = jest.fn();
jest.mock('better-sqlite3', () => {
  return jest.fn().mockImplementation(() => ({
    prepare: jest.fn().mockReturnValue({ run: mockRun, all: mockAll }),
    exec: jest.fn(),
    close: jest.fn(),
    pragma: jest.fn()
  }));
});

// Import the main script to trigger setup
require('./main.js');

describe('db-add-project', () => {
  let addProjectHandler;

  beforeEach(() => {
    // Get the registered handler
    addProjectHandler = ipcMain.handlers['db-add-project'];

    // Reset mocks
    mockRun.mockReset();
    jest.clearAllMocks();

    // Basic mock implementation for run
    mockRun.mockReturnValue({ lastInsertRowid: 123 });
  });

  it('should successfully add a project', async () => {
    const project = { name: 'Test Project', color: '#ff0000' };

    // We expect the wrapper to return the value
    const result = await addProjectHandler({}, project);

    expect(result).toEqual({
      name: 'Test Project',
      color: '#ff0000',
      id: 123,
      status: 'active'
    });
  });

  it('should handle and rethrow database errors', async () => {
    const project = { name: 'Test Project', color: '#ff0000' };

    // Make the DB operation throw
    const dbError = new Error('Database connection failed');
    mockRun.mockImplementation(() => {
      throw dbError;
    });

    // Suppress console.error for this test as the handler catches and logs it
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(addProjectHandler({}, project)).rejects.toThrow('An internal error occurred during the IPC operation');

    expect(consoleSpy).toHaveBeenCalledWith(
      'Error adding project:',
      dbError
    );

    consoleSpy.mockRestore();
  });
});
