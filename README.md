# Control Stock

An inventory management application designed to track stock for restaurant/food service businesses.

## Features

- Track inventory items with boxes and loose units
- Calculate inventory totals
- Mark critical items for priority monitoring
- Customize units per box for each product
- Save inventory data to Google Sheets
- View inventory history

## Installation

Node.js 20.9 or newer is required.

1. Clone the repository
2. Install dependencies:

   ```
   npm install
   ```

   or

   ```
   pnpm install
   ```

3. Copy `.env.example` to `.env.local` and update the public browser configuration:

   ```
   cp .env.example .env.local
   ```

4. Start the development server:
   ```
   npm run dev
   ```
   or
   ```
   pnpm dev
   ```

## Google Sheets Integration

The app now integrates with Google Sheets to sync inventory data, allowing you to:

1. Fetch inventory items from Google Sheets
2. Save inventory updates back to Google Sheets
3. Track inventory history in Google Sheets
4. Customize item details directly from Google Sheets

### Setting up Google Sheets API

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the Google Sheets API for your project
4. Create credentials (API Key and OAuth 2.0 Client ID)
5. Add the credentials to your `.env.local` file:

```
NEXT_PUBLIC_GOOGLE_API_KEY=your-restricted-browser-api-key
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-oauth-web-client-id.apps.googleusercontent.com
NEXT_PUBLIC_GOOGLE_SPREADSHEET_ID=your-non-sensitive-spreadsheet-id
```

These three values are downloaded by every browser and therefore are not secrets. The API key must be restricted in Google Cloud to the Google Sheets API and to the exact production/development HTTP referrers. The OAuth client must contain only approved JavaScript origins. Never expose a client secret, service-account key, refresh token, or private key through a `NEXT_PUBLIC_` variable.

The spreadsheet ID identifies a resource and should still be treated as private metadata. Use a dedicated spreadsheet that contains no personal data beyond what the application needs, and rely on Google sharing permissions—not the ID—for access control.

## Security

- Revoke or rotate any credential that has ever been committed; deleting it from the latest revision does not remove it from Git history.
- Keep `.env.local` untracked. Only the placeholder-only `.env.example` may be committed.
- Run `npm run check` before publishing changes. It performs type checking, linting, a production build, and a high-severity dependency audit.
- The Google authorization flow requests write access to spreadsheets. Disconnect from the app when finished, especially on a shared device.
- Inventory and history are cached in browser `localStorage` for offline use. Do not use a shared browser profile for sensitive stock data.
- Report suspected vulnerabilities according to [SECURITY.md](SECURITY.md).

### Spreadsheet Structure

The app will create the following sheets in your Google Spreadsheet:

1. **Inventory**: Contains all inventory items with their details

   - Columns: ID, Name, Category, Units Per Box, Default Units Per Box, Critical, Boxes, Loose Units

2. **PackConfigurations**: Tracks customized units per box settings

   - Columns: Item ID, Item Name, Units Per Box

3. **History\_{date}**: Daily inventory tracking sheets (created automatically)
   - Columns: ID, Timestamp, Item Name, Total, Critical

### Modifying Items in Google Sheets

You can directly modify the inventory items in the Google Sheets:

1. Open your Google Spreadsheet
2. Navigate to the "Inventory" sheet
3. Add, modify or remove items
4. The changes will be reflected in the app when you reload.

### Offline Fallback

If Google Sheets connectivity is unavailable, the app will use local data:

- The app starts with a set of default items
- New items added in Google Sheets will sync when connection is restored
- Local changes will sync to Google Sheets when connection is available

## Technologies

- Next.js
- React
- TypeScript
- Tailwind CSS
- Google Sheets API
