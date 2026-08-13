import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { HistoryContent } from './HistoryContent';

export function HistoryTab() {
  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between'>
        <CardTitle className='text-xl'>Registros de Inventario</CardTitle>
      </CardHeader>
      <HistoryContent />
    </Card>
  );
}
