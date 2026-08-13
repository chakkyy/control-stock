'use client';

import React, { createContext, useState, useContext, useEffect } from 'react';
import { useGoogleSheets } from '@/hooks/use-google-sheets';
import { InventoryItem, HistoryEntry } from '@/types';

const googleSheetsConfig = {
  apiKey: process.env.NEXT_PUBLIC_GOOGLE_API_KEY?.trim() ?? '',
  clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? '',
  spreadsheetId: process.env.NEXT_PUBLIC_GOOGLE_SPREADSHEET_ID?.trim() ?? '',
};

type InventoryContextType = {
  isAuthenticated: boolean;
  isLoading: boolean;
  inventoryItems: InventoryItem[];
  login: () => Promise<boolean>;
  logout: () => void;
  updateInventoryItem: (item: InventoryItem) => void;
  saveHistory: (comment: string) => Promise<boolean>;
  refreshInventory: () => void;
  getHistoryEntries: () => Promise<HistoryEntry[]>;
  resetStockQuantities: () => void;
  error: any;
};

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [localInventory, setLocalInventory] = useState<InventoryItem[]>([]);

  const {
    isAuthenticated,
    login: googleSheetsLogin,
    logout,
    inventoryItems,
    isLoadingInventory,
    isInventoryError,
    inventoryError,
    refetchInventoryItems,
    saveHistory: saveHistoryToSheets,
    getHistoryEntries: getHistoryEntriesFromSheets,
  } = useGoogleSheets(googleSheetsConfig);

  // On initial load, try to load from localStorage if available
  useEffect(() => {
    // Try to load from localStorage first
    const savedInventory = localStorage.getItem('latestInventory');
    if (savedInventory) {
      try {
        const parsedInventory = JSON.parse(savedInventory);
        if (Array.isArray(parsedInventory) && parsedInventory.length > 0) {
          // Browser storage is only available after hydration.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setLocalInventory(parsedInventory);
        }
      } catch (e) {
        console.error('Error parsing localStorage inventory', e);
      }
    }
  }, []);

  // Custom login function that preserves local inventory data
  const login = async () => {
    // Store local inventory before login
    const currentLocalInventory = [...localInventory];

    // Perform Google Sheets login
    const success = await googleSheetsLogin();

    if (success) {
      // After successful login, merge remote data with local changes
      // We want to keep our local quantities but get any updated product information
      if (inventoryItems && inventoryItems.length > 0 && currentLocalInventory.length > 0) {
        const mergedInventory = inventoryItems.map(remoteItem => {
          // Find corresponding local item
          const localItem = currentLocalInventory.find(item => item.id === remoteItem.id);

          if (localItem) {
            // Preserve local quantities but use remote item details
            return {
              ...remoteItem,
              boxes: localItem.boxes || 0,
              looseUnits: localItem.looseUnits || 0,
              looseUnitHistory: localItem.looseUnitHistory || [],
            };
          }

          return remoteItem;
        });

        // Update local inventory with merged data
        setLocalInventory(mergedInventory);

        // Update localStorage
        localStorage.setItem('latestInventory', JSON.stringify(mergedInventory));
      }
    }

    return success;
  };

  // Initialize local inventory from Google Sheets data when it's loaded,
  // but only if we don't have local data already
  useEffect(() => {
    if (inventoryItems && inventoryItems.length > 0 && localInventory.length === 0) {
      // React Query delivers the external snapshot after the provider mounts.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLocalInventory(JSON.parse(JSON.stringify(inventoryItems)));

      // Also update localStorage
      localStorage.setItem('latestInventory', JSON.stringify(inventoryItems));
    }
  }, [inventoryItems, localInventory.length]);

  // Update a single inventory item locally
  const updateInventoryItem = (updatedItem: InventoryItem) => {
    const updatedInventory = localInventory.map(item => (item.id === updatedItem.id ? updatedItem : item));

    setLocalInventory(updatedInventory);

    // Update localStorage immediately to prevent loss on refresh
    localStorage.setItem('latestInventory', JSON.stringify(updatedInventory));
  };

  // Reset all stock quantities to zero
  const resetStockQuantities = () => {
    setLocalInventory(prevItems =>
      prevItems.map(item => ({
        ...item,
        boxes: 0,
        looseUnits: 0,
        looseUnitHistory: [],
      }))
    );

    // Update localStorage
    localStorage.setItem(
      'latestInventory',
      JSON.stringify(
        localInventory.map(item => ({
          ...item,
          boxes: 0,
          looseUnits: 0,
          looseUnitHistory: [],
        }))
      )
    );
  };

  // Save current inventory state to history
  const saveHistory = async (comment: string) => {
    // Filter out items with empty names and calculate totals for each item before saving
    const itemsWithTotals = localInventory
      .filter(item => !!item.name.trim())
      .map(item => ({
        ...item,
        total: (item.boxes || 0) * (item.unitsPerBox || 0) + (item.looseUnits || 0),
      }));

    const timestamp = new Date().toISOString();
    const historyEntry: HistoryEntry = {
      id: Date.now().toString(),
      timestamp,
      items: itemsWithTotals,
      comment,
    };

    // Always save to localStorage first
    const savedHistory = JSON.parse(localStorage.getItem('calculationHistory') || '[]') as HistoryEntry[];
    savedHistory.push(historyEntry);
    localStorage.setItem('calculationHistory', JSON.stringify(savedHistory));

    // Save latest inventory state for offline use
    localStorage.setItem('latestInventory', JSON.stringify(itemsWithTotals));

    // Store unsaved entries for later sync when logged in
    if (!isAuthenticated) {
      // Store the pending entries to sync later
      const pendingEntries = JSON.parse(localStorage.getItem('pendingHistoryEntries') || '[]') as HistoryEntry[];
      pendingEntries.push(historyEntry);
      localStorage.setItem('pendingHistoryEntries', JSON.stringify(pendingEntries));

      return true; // Return true even though we haven't saved to Sheets yet
    }

    // If authenticated, save to Google Sheets
    const success = await saveHistoryToSheets(historyEntry);

    if (success) {
      // Also try to save any pending entries
      const pendingEntries = JSON.parse(localStorage.getItem('pendingHistoryEntries') || '[]') as HistoryEntry[];

      if (pendingEntries.length > 0) {
        // Save each pending entry
        for (const entry of pendingEntries) {
          await saveHistoryToSheets(entry);
        }

        // Clear pending entries if successful
        localStorage.setItem('pendingHistoryEntries', JSON.stringify([]));
      }
    }

    return success;
  };

  // Get history entries
  const getHistoryEntries = async () => {
    if (!isAuthenticated) return [];
    return await getHistoryEntriesFromSheets();
  };

  // Refresh inventory from Google Sheets
  const refreshInventory = () => {
    if (isAuthenticated) {
      refetchInventoryItems();
    }
  };

  const value = {
    isAuthenticated,
    isLoading: isLoadingInventory,
    inventoryItems: localInventory,
    login,
    logout,
    updateInventoryItem,
    saveHistory,
    refreshInventory,
    getHistoryEntries,
    resetStockQuantities,
    error: isInventoryError ? inventoryError : null,
  };

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
