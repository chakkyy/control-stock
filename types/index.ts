export interface InventoryItem {
  id: string | number;
  name: string;
  category: string;
  isCritical: boolean;
  unitsPerBox: number;
  defaultUnitsPerBox?: number;
  unitOfMeasurement?: string;
  boxes: number;
  looseUnits?: number;
  looseUnitHistory?: number[];
  total?: number;
  minQuantity?: number;
}

export interface HistoryEntry {
  id?: string;
  timestamp: string;
  items: InventoryItem[];
  comment: string;
}

export interface SheetConfig {
  apiKey: string;
  clientId: string;
  spreadsheetId: string;
}
