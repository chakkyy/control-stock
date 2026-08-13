'use client';

import { InventoryItem } from '@/types';
import { ProductCard } from './product-card';

interface ProductsListProps {
  title: string;
  items: InventoryItem[];
  looseUnitInputs: { [key: string | number]: string };
  onBoxChange: (id: string | number, value: string) => void;
  onLooseUnitInputChange: (id: string | number, value: string) => void;
  onAddLooseUnits: (id: string | number) => void;
}

export function ProductsList({
  title,
  items,
  looseUnitInputs,
  onBoxChange,
  onLooseUnitInputChange,
  onAddLooseUnits,
}: ProductsListProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className='space-y-4'>
      <h3 className='font-semibold border-b pb-2'>{title}</h3>
      {items.map(item => (
        <ProductCard
          key={item.id.toString()}
          item={item}
          looseUnitInput={looseUnitInputs[item.id] || ''}
          onBoxChange={onBoxChange}
          onLooseUnitInputChange={onLooseUnitInputChange}
          onAddLooseUnits={onAddLooseUnits}
        />
      ))}
    </div>
  );
}
