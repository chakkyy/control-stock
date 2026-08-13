'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useInventory } from '@/contexts/InventoryContext';
import { CalculateTotalsSheet } from '@/components/calculate-totals-sheet';
import { Card } from '@/components/ui/card';
import { InventoryHeader, InventoryContent } from '@/components/inventory';
import { HistoryTab } from '@/components/history/HistoryTab';
import { ResetStockDialog } from '@/components/dialogs/ResetStockDialog';
import { useInventoryState } from '@/hooks/useInventoryState';

export default function Home() {
  const { login, logout, saveHistory, isAuthenticated, getHistoryEntries } = useInventory();

  const [isSaving, setIsSaving] = useState(false);

  const {
    inventoryItems,
    isLoading,
    error,
    looseUnitInputs,
    isResetDialogOpen,
    setIsResetDialogOpen,
    isCalculateSheetOpen,
    setIsCalculateSheetOpen,
    handleBoxChange,
    handleLooseUnitInputChange,
    handleAddLooseUnits,
    handleResetStock,
    confirmResetStock,
    calculateTotals,
  } = useInventoryState();

  // Save inventory data to history in Google Sheets
  const handleSaveToHistory = async (comment: string = '') => {
    setIsSaving(true);

    try {
      // Call the context's saveHistory function
      const success = await saveHistory(comment);

      if (success) {
        if (isAuthenticated) {
          // We'll let HistoryContent handle updating the history
          await getHistoryEntries();
        }

        // Close the calculate sheet
        setIsCalculateSheetOpen(false);
      }
    } catch (err) {
      console.error('Error al guardar el historial:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className='container py-4 max-w-4xl'>
      <Tabs defaultValue='inventory'>
        <TabsList className='grid grid-cols-2 mb-4'>
          <TabsTrigger value='inventory'>Inventario</TabsTrigger>
          <TabsTrigger value='history'>Historial</TabsTrigger>
        </TabsList>

        <TabsContent value='inventory'>
          <Card>
            <InventoryHeader
              isAuthenticated={isAuthenticated}
              onLogin={login}
              onLogout={logout}
              onCalculate={() => setIsCalculateSheetOpen(true)}
              onResetStock={handleResetStock}
            />

            <InventoryContent
              isLoading={isLoading}
              isRefreshing={false}
              error={error}
              isAuthenticated={isAuthenticated}
              inventoryItems={inventoryItems}
              looseUnitInputs={looseUnitInputs}
              onLogin={login}
              onBoxChange={handleBoxChange}
              onLooseUnitInputChange={handleLooseUnitInputChange}
              onAddLooseUnits={handleAddLooseUnits}
            />
          </Card>
        </TabsContent>

        <TabsContent value='history'>
          <HistoryTab />
        </TabsContent>
      </Tabs>

      <CalculateTotalsSheet
        isOpen={isCalculateSheetOpen}
        setIsOpen={setIsCalculateSheetOpen}
        items={calculateTotals()}
        onSave={handleSaveToHistory}
        isAuthenticated={isAuthenticated}
        isSaving={isSaving}
      />

      <ResetStockDialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen} onConfirm={confirmResetStock} />
    </div>
  );
}
