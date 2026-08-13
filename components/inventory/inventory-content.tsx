'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { LogIn } from 'lucide-react';
import { InventoryItem } from '@/types';
import { ProductsList } from './products-list';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface InventoryContentProps {
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  isAuthenticated: boolean;
  inventoryItems: InventoryItem[];
  looseUnitInputs: { [key: string | number]: string };
  onLogin: () => void;
  onBoxChange: (id: string | number, value: string) => void;
  onLooseUnitInputChange: (id: string | number, value: string) => void;
  onAddLooseUnits: (id: string | number) => void;
}

export function InventoryContent({
  isLoading,
  isRefreshing,
  error,
  isAuthenticated,
  inventoryItems,
  looseUnitInputs,
  onLogin,
  onBoxChange,
  onLooseUnitInputChange,
  onAddLooseUnits,
}: InventoryContentProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Get unique categories from items
  const categories = [
    'all',
    ...Array.from(new Set(inventoryItems.map(item => item.category).filter(category => category))),
  ];

  // Filter items by search term and category
  const filteredItems = inventoryItems.filter(
    item =>
      item.name !== '' &&
      item.category !== '' &&
      item.id !== '' &&
      (searchTerm === '' || item.name.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (selectedCategory === 'all' || item.category === selectedCategory)
  );

  const criticalItems = filteredItems.filter(item => item.isCritical);
  const otherItems = filteredItems.filter(item => !item.isCritical);

  if (isLoading || isRefreshing) {
    return (
      <CardContent className='space-y-6'>
        <div className='text-center py-4'>Cargando inventario...</div>
      </CardContent>
    );
  }

  if (error) {
    return (
      <CardContent className='space-y-6'>
        <div className='text-center py-4 text-red-500'>Error al cargar el inventario: {error}</div>
      </CardContent>
    );
  }

  if (!isAuthenticated && inventoryItems.length === 0) {
    return (
      <CardContent className='space-y-6'>
        <div className='text-center py-12'>
          <p className='text-lg mb-4'>Debe iniciar sesión para ver el inventario completo</p>
          <Button onClick={onLogin}>
            <LogIn className='h-4 w-4 mr-2' />
            Conectar con Google
          </Button>
        </div>
      </CardContent>
    );
  }

  if (inventoryItems.length === 0) {
    return (
      <CardContent className='space-y-6'>
        <div className='text-center py-12'>
          <p className='text-muted-foreground'>
            No hay productos en el inventario. Configure la hoja de cálculo en Google Sheets.
          </p>
        </div>
      </CardContent>
    );
  }

  return (
    <CardContent className='space-y-6'>
      <div className='flex flex-col md:flex-row gap-4'>
        <div className='flex-1'>
          <Input placeholder='Buscar producto...' value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div className='w-full md:w-1/3'>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger>
              <SelectValue placeholder='Filtrar por categoría' />
            </SelectTrigger>
            <SelectContent>
              {categories.map(category => (
                <SelectItem key={category} value={category}>
                  {category === 'all' ? 'Todas las categorías' : category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <ProductsList
        title='Productos Críticos'
        items={criticalItems}
        looseUnitInputs={looseUnitInputs}
        onBoxChange={onBoxChange}
        onLooseUnitInputChange={onLooseUnitInputChange}
        onAddLooseUnits={onAddLooseUnits}
      />

      <ProductsList
        title='Otros Productos'
        items={otherItems}
        looseUnitInputs={looseUnitInputs}
        onBoxChange={onBoxChange}
        onLooseUnitInputChange={onLooseUnitInputChange}
        onAddLooseUnits={onAddLooseUnits}
      />
    </CardContent>
  );
}
