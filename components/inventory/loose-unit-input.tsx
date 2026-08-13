'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus } from 'lucide-react';
import { KeyboardEvent, ChangeEvent } from 'react';

interface LooseUnitInputProps {
  itemId: string | number;
  value: string;
  onChange: (id: string | number, value: string) => void;
  onAdd: (id: string | number) => void;
}

export function LooseUnitInput({ itemId, value, onChange, onAdd }: LooseUnitInputProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onAdd(itemId);
    }
  };

  return (
    <div className='flex gap-2'>
      <Input
        type='number'
        min='0'
        step='0.5'
        value={value || ''}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(itemId, e.target.value)}
        className='text-lg'
        inputMode='decimal'
        onKeyDown={handleKeyDown}
      />
      <Button type='button' size='icon' onClick={() => onAdd(itemId)} className='flex-shrink-0'>
        <Plus className='h-4 w-4' />
        <span className='sr-only'>Añadir</span>
      </Button>
    </div>
  );
}
