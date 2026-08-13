import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HistoryEntry, SheetConfig } from '@/types';
import {
  initGoogleSheetsAPI,
  authenticateGoogleSheets,
  getInventoryItemsFromGoogleSheets,
  saveHistoryToGoogleSheets,
  getHistoryEntriesFromGoogleSheets,
  revokeGoogleSheetsAccess,
} from '@/services/googleSheets';

export const useGoogleSheets = (config: SheetConfig) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  // Initialize Google Sheets API
  useEffect(() => {
    const init = async () => {
      const initialized = await initGoogleSheetsAPI(config);
      setIsInitialized(initialized);
    };
    init();
  }, [config]);

  // Login to Google Sheets
  const login = useCallback(async () => {
    if (!isInitialized) return false;

    try {
      // Make sure the tokenClient callback doesn't trigger a page refresh
      const success = await authenticateGoogleSheets();
      setIsAuthenticated(success);
      return success;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }, [isInitialized]);

  // Logout function (clears the current token)
  const logout = useCallback(() => {
    revokeGoogleSheetsAccess();
    setIsAuthenticated(false);
  }, []);

  // Fetch inventory items from Google Sheets
  const {
    data: inventoryItems,
    isLoading: isLoadingInventory,
    isError: isInventoryError,
    error: inventoryError,
    refetch: refetchInventoryItems,
  } = useQuery({
    queryKey: ['inventoryItems', isAuthenticated],
    queryFn: async () => {
      if (!isAuthenticated) return [];
      const items = await getInventoryItemsFromGoogleSheets(config);
      return items || [];
    },
    enabled: isAuthenticated,
    staleTime: Infinity, // Only refetch when explicitly requested
  });

  // Save history to Google Sheets
  const saveHistory = useCallback(
    async (historyEntry: HistoryEntry) => {
      if (!isAuthenticated) return false;
      return await saveHistoryToGoogleSheets(historyEntry, config);
    },
    [isAuthenticated, config]
  );

  // Get history entries from Google Sheets
  const getHistoryEntries = useCallback(async () => {
    if (!isAuthenticated) return [];
    const entries = await getHistoryEntriesFromGoogleSheets(config);
    return entries || [];
  }, [isAuthenticated, config]);

  return {
    isInitialized,
    isAuthenticated,
    login,
    logout,
    inventoryItems: inventoryItems || [],
    isLoadingInventory,
    isInventoryError,
    inventoryError,
    refetchInventoryItems,
    saveHistory,
    getHistoryEntries,
  };
};
