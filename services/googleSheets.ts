import { InventoryItem, HistoryEntry, SheetConfig } from '@/types';

const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';
let gapi: any = null;
let tokenClient: any = null;
let gapiInited = false;
let tokenInited = false;
let initializationPromise: Promise<boolean> | null = null;

const loadScript = (id: string, src: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const existingScript = document.getElementById(id) as HTMLScriptElement | null;
    if (existingScript?.dataset.loaded === 'true') {
      resolve();
      return;
    }

    const script = existingScript ?? document.createElement('script');
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true';
      resolve();
    }, { once: true });
    script.addEventListener('error', () => reject(new Error(`No se pudo cargar ${src}`)), { once: true });

    if (!existingScript) document.head.appendChild(script);
  });

const isValidConfig = (config: SheetConfig): boolean =>
  /^AIza[\w-]{30,}$/.test(config.apiKey) &&
  /^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(config.clientId) &&
  /^[\w-]{20,}$/.test(config.spreadsheetId);

export const initGoogleSheetsAPI = async (config: SheetConfig): Promise<boolean> => {
  if (typeof window === 'undefined') return false;

  if (!isValidConfig(config)) return false;
  if (gapiInited && tokenInited) return true;
  if (initializationPromise) return initializationPromise;

  initializationPromise = (async () => {
    try {
      await Promise.all([
        loadScript('google-api-script', 'https://apis.google.com/js/api.js'),
        loadScript('google-identity-script', 'https://accounts.google.com/gsi/client'),
      ]);

      gapi = window.gapi;
      await new Promise<void>((resolve, reject) => {
        gapi.load('client', { callback: resolve, onerror: reject });
      });
      await gapi.client.init({
        apiKey: config.apiKey,
        discoveryDocs: ['https://sheets.googleapis.com/$discovery/rest?version=v4'],
      });
      gapiInited = true;

      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: config.clientId,
        scope: SCOPES,
        callback: () => undefined,
      });
      tokenInited = true;

      return true;
    } catch {
      gapiInited = false;
      tokenInited = false;
      initializationPromise = null;
      return false;
    }
  })();

  return initializationPromise;
};

// Function to request authentication - must be called from a user action
export const authenticateGoogleSheets = (): Promise<boolean> => {
  return new Promise(resolve => {
    if (!tokenClient) {
      resolve(false);
      return;
    }

    // Set up callback to resolve the promise without page refresh
    tokenClient.callback = (response: any) => {
      if (response.error) {
        resolve(false);
        return;
      }

      resolve(true);
    };

    try {
      // Use a non-redirecting flow if possible
      tokenClient.requestAccessToken({
        prompt: 'consent',
      });
    } catch {
      resolve(false);
    }
  });
};

export const revokeGoogleSheetsAccess = (): void => {
  const accessToken = gapi?.client?.getToken?.()?.access_token;
  if (accessToken) window.google?.accounts?.oauth2?.revoke(accessToken);
  gapi?.client?.setToken?.(null);
};

export const saveHistoryToGoogleSheets = async (history: HistoryEntry, config: SheetConfig): Promise<boolean> => {
  try {
    if (!gapi) return false;

    const date = new Date(history.timestamp).toISOString().split('T')[0];
    const sheetName = `Historial_${date}`;

    // Check if sheet exists, if not create it
    const sheetsResponse = await gapi.client.sheets.spreadsheets.get({
      spreadsheetId: config.spreadsheetId,
    });

    const sheets = sheetsResponse.result.sheets;
    const sheetExists = sheets.some((sheet: any) => sheet.properties.title === sheetName);

    if (!sheetExists) {
      await gapi.client.sheets.spreadsheets.batchUpdate({
        spreadsheetId: config.spreadsheetId,
        resource: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: sheetName,
                },
              },
            },
          ],
        },
      });

      // Add headers
      await gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId: config.spreadsheetId,
        range: `${sheetName}!A1:F1`,
        valueInputOption: 'RAW',
        resource: {
          values: [['Hora', 'Comentario', 'Nombre del Item', 'Total', 'Crítico']],
        },
      });
    }

    // Prepare data rows with just time instead of full timestamp
    const formattedTime = new Date(history.timestamp).toLocaleTimeString('es-ES');

    const rows = history.items.map(item => [
      formattedTime,
      history.comment || '',
      item.name,
      item.total || 0,
      item.isCritical ? 'Si' : 'No',
    ]);

    // Append data
    await gapi.client.sheets.spreadsheets.values.append({
      spreadsheetId: config.spreadsheetId,
      range: `${sheetName}!A2`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      resource: {
        values: rows,
      },
    });

    return true;
  } catch (error) {
    console.error('Error saving to Google Sheets:', error);
    return false;
  }
};

export const getHistoryEntriesFromGoogleSheets = async (config: SheetConfig): Promise<HistoryEntry[] | null> => {
  try {
    if (!gapi) return null;

    // Get all sheets in the spreadsheet
    const sheetsResponse = await gapi.client.sheets.spreadsheets.get({
      spreadsheetId: config.spreadsheetId,
    });

    const sheets = sheetsResponse.result.sheets;
    // Filter sheets that have "Historial_" prefix
    const historySheets = sheets.filter((sheet: any) => sheet.properties.title.startsWith('Historial_'));

    if (historySheets.length === 0) {
      // No history sheets found
      return [];
    }

    // Get entries from all history sheets, starting from most recent
    const allEntries: HistoryEntry[] = [];

    // Sort sheets by date (most recent first)
    historySheets.sort((a: any, b: any) => {
      const dateA = a.properties.title.split('_')[1];
      const dateB = b.properties.title.split('_')[1];
      return dateB.localeCompare(dateA);
    });

    for (const sheet of historySheets) {
      const sheetName = sheet.properties.title;

      // Get all data from this sheet
      const response = await gapi.client.sheets.spreadsheets.values.get({
        spreadsheetId: config.spreadsheetId,
        range: `${sheetName}`,
      });

      const rows = response.result.values || [];

      if (rows.length <= 1) {
        // Only headers exist in this sheet
        continue;
      }

      // Group entries by timestamp and comment (they form a unique entry)
      const entriesByTimestamp: Record<string, HistoryEntry> = {};

      // Skip header row
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length < 5) continue;

        const time = row[0];
        const comment = row[1] || '';
        const itemName = row[2] || '';
        const itemTotal = parseInt(row[3], 10) || 0;
        const isCritical = row[4]?.toLowerCase() === 'si' || row[4]?.toLowerCase() === 'sí';

        // Extract date from sheet name (format: Historial_YYYY-MM-DD)
        const date = sheetName.split('_')[1];
        // Combine date and time to get full timestamp
        const timestamp = `${date}T${time}`;

        const entryKey = `${timestamp}-${comment}`;

        if (!entriesByTimestamp[entryKey]) {
          entriesByTimestamp[entryKey] = {
            id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
            timestamp,
            comment,
            items: [],
          };
        }

        // Add item to this entry
        entriesByTimestamp[entryKey].items.push({
          id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
          name: itemName,
          total: itemTotal,
          isCritical,
          category: '',
          unitsPerBox: 0,
          boxes: 0,
        });
      }

      // Add all entries from this sheet to the result array
      allEntries.push(...Object.values(entriesByTimestamp));
    }

    // Sort entries by timestamp (most recent first)
    allEntries.sort((a, b) => {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

    return allEntries;
  } catch (error) {
    console.error('Error reading history from Google Sheets:', error);
    return null;
  }
};

// Helper function to read inventory items from Google Sheets
export const getInventoryItemsFromGoogleSheets = async (config: SheetConfig): Promise<InventoryItem[] | null> => {
  try {
    if (!gapi) return null;

    const sheetName = 'Inventario';

    // Check if sheet exists
    const sheetsResponse = await gapi.client.sheets.spreadsheets.get({
      spreadsheetId: config.spreadsheetId,
    });

    const sheets = sheetsResponse.result.sheets;
    const sheetExists = sheets.some((sheet: any) => sheet.properties.title === sheetName);

    if (!sheetExists) {
      // Create the sheet with headers
      await gapi.client.sheets.spreadsheets.batchUpdate({
        spreadsheetId: config.spreadsheetId,
        resource: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: sheetName,
                },
              },
            },
          ],
        },
      });

      // Add headers
      await gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId: config.spreadsheetId,
        range: `${sheetName}!A1:E1`,
        valueInputOption: 'RAW',
        resource: {
          values: [
            ['ID', 'Nombre', 'Categoría', 'Unidades por Caja', 'Crítico', 'Cantidad Mínima', 'Unidad de Medida'],
          ],
        },
      });

      // Return empty array to indicate sheet was created but no data exists
      return [];
    }

    // Get all inventory items
    const response = await gapi.client.sheets.spreadsheets.values.get({
      spreadsheetId: config.spreadsheetId,
      range: `${sheetName}`,
    });

    const rows = response.result.values || [];

    if (rows.length <= 1) {
      // Only headers exist, return empty array instead of null to prevent infinite fetches
      return [];
    }

    const items: InventoryItem[] = [];

    // Skip header row
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];

      // Skip empty rows
      if (!row || row.length === 0) continue;

      // Convert string values to appropriate types
      const id = parseInt(row[0], 10) || i;
      const name = row[1] || '';
      const category = row[2] || '';
      const unitsPerBox = parseInt(row[3], 10) || 0;
      const isCritical =
        row[4]?.toLowerCase() === 'sí' || row[4]?.toLowerCase() === 'si' || row[4]?.toLowerCase() === 'true';
      const minQuantity = parseInt(row[5], 10) || 10; // Default to 10 if not specified
      const unitOfMeasurement = row[6] || ''; // New field for unit of measurement

      items.push({
        id,
        name,
        category,
        unitsPerBox,
        defaultUnitsPerBox: unitsPerBox, // Same as unitsPerBox
        isCritical,
        minQuantity,
        unitOfMeasurement,
        boxes: 0, // Initialize with zero
        looseUnits: 0, // Initialize with zero
        looseUnitHistory: [], // Initialize with empty array
      });
    }

    return items;
  } catch (error) {
    console.error('Error reading inventory from Google Sheets:', error);
    return null;
  }
};
