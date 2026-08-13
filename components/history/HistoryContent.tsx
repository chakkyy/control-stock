import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Search, ChevronDown, ChevronUp, Copy, Calendar } from 'lucide-react';
import { useHistoryState } from '@/hooks/useHistoryState';
import { useInventory } from '@/contexts/InventoryContext';

export function HistoryContent() {
  const { login, isAuthenticated } = useInventory();
  const {
    history,
    isLoadingHistory,
    expandedEntries,
    searchQuery,
    setSearchQuery,
    selectedMonth,
    setSelectedMonth,
    toggleExpand,
    copyValues,
    formatDate,
    availableMonths,
    filteredHistory,
    formatMonth,
  } = useHistoryState();

  // Render different content based on state
  const renderContent = () => {
    if (history.length === 0) {
      return (
        <div className='text-center py-12'>
          <p className='text-muted-foreground'>No hay cálculos guardados todavía</p>
        </div>
      );
    }

    if (filteredHistory.length === 0) {
      return (
        <div className='text-center py-12'>
          <p className='text-muted-foreground'>No se encontraron resultados para tu búsqueda</p>
        </div>
      );
    }

    return (
      <div className='space-y-4'>
        {filteredHistory.map(entry => (
          <Card key={entry.id || entry.timestamp} className='border shadow-sm'>
            <CardHeader className='pb-2 cursor-pointer' onClick={() => toggleExpand(entry.id || entry.timestamp)}>
              <div className='flex justify-between items-center'>
                <CardTitle className='text-base font-medium'>
                  {formatDate(entry.timestamp)}
                  {entry.comment && <CardDescription className='mt-1'>{entry.comment}</CardDescription>}
                </CardTitle>
                <Button variant='ghost' size='sm'>
                  {expandedEntries[entry.id || entry.timestamp] ? (
                    <ChevronUp className='h-4 w-4' />
                  ) : (
                    <ChevronDown className='h-4 w-4' />
                  )}
                </Button>
              </div>
            </CardHeader>

            {expandedEntries[entry.id || entry.timestamp] && (
              <CardContent>
                <div className='space-y-2 mb-4'>
                  <h3 className='font-semibold border-b pb-2'>Productos Críticos</h3>
                  {entry.items
                    .filter(item => item.isCritical)
                    .map(item => (
                      <div key={item.id.toString()} className='flex justify-between items-center border-b p-2'>
                        <span className='font-medium'>{item.name}</span>
                        <span className='text-red-500 font-bold'>
                          {item.total || 0} {item.unitOfMeasurement || 'unidades'}
                        </span>
                      </div>
                    ))}

                  <h3 className='font-semibold border-b pb-2 mt-6'>Otros Productos</h3>
                  {entry.items
                    .filter(item => !item.isCritical)
                    .map(item => (
                      <div key={item.id.toString()} className='flex justify-between items-center border-b p-2'>
                        <span className='font-medium'>{item.name}</span>
                        <span>
                          {item.total || 0} {item.unitOfMeasurement || 'unidades'}
                        </span>
                      </div>
                    ))}
                </div>
                <Button variant='outline' size='sm' className='w-full' onClick={() => copyValues(entry.items)}>
                  <Copy className='h-4 w-4 mr-2' />
                  Copiar Valores
                </Button>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    );
  };

  return (
    <CardContent>
      {isLoadingHistory && (
        <div className='text-center my-4'>
          <p className='text-muted-foreground'>Obteniendo datos de historial...</p>
        </div>
      )}

      {!isAuthenticated && (
        <div className='text-center my-4'>
          <p className='text-muted-foreground mb-2'>Inicie sesión para sincronizar con Google Sheets</p>
          <Button onClick={login} variant='outline' className='relative animate-pulse group overflow-hidden'>
            <span className='relative z-10'>Conectar con Google</span>
            <span className='absolute inset-0 rounded-md group-hover:animate-spin-slow bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-70 blur-sm group-hover:opacity-100 transition-all duration-1000' />
            <span className='absolute inset-0 rounded-md bg-background z-0' />
          </Button>
        </div>
      )}

      {history.length > 0 && (
        <div className='flex flex-col gap-4 mb-4'>
          <div className='flex flex-col sm:flex-row gap-2'>
            <div className='relative flex-1'>
              <Search className='absolute left-2 top-2.5 h-4 w-4 text-muted-foreground' />
              <Input
                placeholder='Buscar por día del mes...'
                className='pl-8'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                type='number'
                min='1'
                max='31'
              />
            </div>
            <div className='flex gap-2 items-center'>
              <Calendar className='h-4 w-4 text-muted-foreground' />
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className='w-[180px]'>
                  <SelectValue placeholder='Filtrar por mes' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Todos los meses</SelectItem>
                  {availableMonths.map(month => (
                    <SelectItem key={month} value={month}>
                      {formatMonth(month)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}

      {renderContent()}
    </CardContent>
  );
}
