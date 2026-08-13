'use client';

import { Button } from '@/components/ui/button';
import { CardHeader, CardTitle } from '@/components/ui/card';
import { LogIn, LogOut, RotateCcw, ClipboardList } from 'lucide-react';

interface InventoryHeaderProps {
  isAuthenticated: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onCalculate: () => void;
  onResetStock: () => void;
}

export function InventoryHeader({
  isAuthenticated,
  onLogin,
  onLogout,
  onCalculate,
  onResetStock,
}: InventoryHeaderProps) {
  return (
    <CardHeader className='flex flex-col sm:flex-row items-center justify-between gap-2'>
      <CardTitle className='text-2xl font-bold mb-2 sm:mb-0'>Stock</CardTitle>
      <div className='flex flex-wrap gap-2 justify-center sm:justify-end'>
        {!isAuthenticated ? (
          <>
            <Button variant='outline' size='sm' onClick={onLogin}>
              <LogIn className='h-4 w-4 mr-1' />
              Conectar Google
            </Button>
            <Button variant='outline' size='sm' onClick={onCalculate}>
              <ClipboardList className='h-4 w-4 mr-1' />
              Resumen
            </Button>
            <Button variant='outline' size='sm' onClick={onResetStock}>
              <RotateCcw className='h-4 w-4 mr-1' />
              Reiniciar
            </Button>
          </>
        ) : (
          <>
            <Button variant='outline' size='sm' onClick={onLogout}>
              <LogOut className='h-4 w-4 mr-1' />
              Desconectar Google
            </Button>
            <Button variant='outline' size='sm' onClick={onCalculate}>
              <ClipboardList className='h-4 w-4 mr-1' />
              Resumen
            </Button>
            <Button variant='outline' size='sm' onClick={onResetStock}>
              <RotateCcw className='h-4 w-4 mr-1' />
              Reiniciar
            </Button>
          </>
        )}
      </div>
    </CardHeader>
  );
}
