'use client';

import { ChangeEvent } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { InventoryItem } from '@/types';
import { LooseUnitInput } from './loose-unit-input';
import { LooseUnitHistory } from './loose-unit-history';

interface ProductCardProps {
  item: InventoryItem;
  looseUnitInput: string;
  onBoxChange: (id: string | number, value: string) => void;
  onLooseUnitInputChange: (id: string | number, value: string) => void;
  onAddLooseUnits: (id: string | number) => void;
}

export function ProductCard({
  item,
  looseUnitInput,
  onBoxChange,
  onLooseUnitInputChange,
  onAddLooseUnits,
}: ProductCardProps) {
  const totalUnits = (item.boxes || 0) * item.unitsPerBox + (item.looseUnits || 0);
  const isCritical = item.isCritical;

  return (
    <Card className={`border-l-4 ${isCritical ? 'border-l-red-500' : 'border-l-gray-300'}`}>
      <CardHeader className='p-4 pb-2 flex flex-row justify-between items-center'>
        <div>
          <h3 className='font-medium'>{item.name}</h3>
          <p className='text-sm text-muted-foreground'>{item.category}</p>
        </div>
        <div className='flex items-center'>
          <span className='text-sm mr-2'>{item.unitsPerBox} unidades/caja</span>
        </div>
      </CardHeader>
      <CardContent className='p-4 pt-2'>
        <div className='grid grid-cols-2 gap-4 mb-3'>
          <div>
            <label className='text-sm font-medium mb-1 block'>Cajas</label>
            <Input
              type='number'
              min='0'
              value={item.boxes || ''}
              onChange={(e: ChangeEvent<HTMLInputElement>) => onBoxChange(item.id, e.target.value)}
              className='text-lg'
              inputMode='numeric'
            />
          </div>
          <div>
            <label className='text-sm font-medium mb-1 block'>Unidades Sueltas</label>
            <LooseUnitInput
              itemId={item.id}
              value={looseUnitInput}
              onChange={onLooseUnitInputChange}
              onAdd={onAddLooseUnits}
            />
          </div>
        </div>

        <LooseUnitHistory history={item.looseUnitHistory || []} total={item.looseUnits || 0} />

        <div className='mt-3 text-sm'>
          <strong>Total:</strong> ({item.boxes || 0} cajas × {item.unitsPerBox}) + {item.looseUnits || 0} = {totalUnits}{' '}
          {item.unitOfMeasurement || 'unidades'}
        </div>
      </CardContent>
    </Card>
  );
}
