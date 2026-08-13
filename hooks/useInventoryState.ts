import { useState } from 'react';
import { InventoryItem } from '@/types';
import { useInventory } from '@/contexts/InventoryContext';

// Define a type for the loose unit inputs state
interface LooseUnitInputs {
  [key: string | number]: string;
}

export function useInventoryState() {
  const { inventoryItems, isLoading, error, isAuthenticated, updateInventoryItem, resetStockQuantities } =
    useInventory();

  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [isCalculateSheetOpen, setIsCalculateSheetOpen] = useState<boolean>(false);
  const [looseUnitInputs, setLooseUnitInputs] = useState<LooseUnitInputs>({});

  // Handle updating boxes count for an item
  const handleBoxChange = (id: string | number, value: string) => {
    const foundItem = inventoryItems.find(item => item.id === id);
    if (foundItem) {
      updateInventoryItem({
        ...foundItem,
        boxes: Number.parseInt(value, 10) || 0,
      });
    }
  };

  // Handle change in loose unit input fields
  const handleLooseUnitInputChange = (id: string | number, value: string) => {
    setLooseUnitInputs({ ...looseUnitInputs, [id]: value });
  };

  // Add loose units to an item
  const handleAddLooseUnits = (id: string | number) => {
    const valueToAdd = Number.parseFloat(looseUnitInputs[id]) || 0;
    if (valueToAdd > 0) {
      const foundItem = inventoryItems.find(item => item.id === id);
      if (foundItem) {
        updateInventoryItem({
          ...foundItem,
          looseUnits: (foundItem.looseUnits || 0) + valueToAdd,
          looseUnitHistory: [...(foundItem.looseUnitHistory || []), valueToAdd],
        });
      }
      // Clear the input after adding
      setLooseUnitInputs({ ...looseUnitInputs, [id]: '' });
    }
  };

  // Handle reset stock button click
  const handleResetStock = () => {
    setIsResetDialogOpen(true);
  };

  // Confirm reset stock
  const confirmResetStock = () => {
    resetStockQuantities();
    setIsResetDialogOpen(false);
  };

  // Calculate totals for all items
  const calculateTotals = (): InventoryItem[] => {
    return inventoryItems.map(item => ({
      ...item,
      total: (item.boxes || 0) * (item.unitsPerBox || 0) + (item.looseUnits || 0),
    }));
  };

  return {
    inventoryItems,
    isLoading,
    error,
    isAuthenticated,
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
  };
}
