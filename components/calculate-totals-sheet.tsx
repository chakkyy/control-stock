import { InventoryItem } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export interface CalculateTotalsSheetProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  items: InventoryItem[];
  onSave: (comment: string) => void;
  isAuthenticated: boolean;
  isSaving?: boolean;
}

export function CalculateTotalsSheet({
  isOpen,
  setIsOpen,
  items,
  onSave,
  isAuthenticated,
  isSaving = false,
}: CalculateTotalsSheetProps) {
  const [comment, setComment] = useState('');

  // Filter out items with empty names and make sure all items have calculated totals
  const validItems = items
    .filter((item) => !!item.name.trim())
    .map((item) => ({
      ...item,
      total:
        (item.boxes || 0) * (item.unitsPerBox || 0) +
        (item.looseUnits || 0),
    }));

  // Filter items based on isCritical flag
  const criticalItems = validItems.filter((item) => item.isCritical);

  // All non-critical items
  const nonCriticalItems = validItems.filter(
    (item) => !item.isCritical
  );

  const handleSave = () => {
    // Only call onSave if authenticated
    if (isAuthenticated) {
      onSave(comment);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="w-full md:max-w-md lg:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle>Resumen del Inventario</SheetTitle>
        </SheetHeader>

        <div className="space-y-6">
          {criticalItems.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold text-red-600">
                Productos Críticos
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead className="text-right font-semibold">
                      Total
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {criticalItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {item.name}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-red-500">
                        {item.total}{' '}
                        {item.unitOfMeasurement || 'unidades'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="font-semibold">
              {criticalItems.length > 0
                ? 'Otros Productos'
                : 'Todos los Productos'}
            </h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead className="text-right font-semibold">
                    Total
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nonCriticalItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {item.name}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-blue-600">
                      {item.total}{' '}
                      {item.unitOfMeasurement || 'unidades'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Comentario</Label>
            <Textarea
              id="comment"
              placeholder="Agregar comentario (opcional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
        </div>

        <SheetFooter className="mt-6">
          {!isAuthenticated ? (
            <div className="w-full text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                Debe iniciar sesión para guardar el historial.
              </p>
              <Button disabled={true} className="w-full opacity-70">
                Guardar Resultados
              </Button>
            </div>
          ) : (
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full"
            >
              {isSaving && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isSaving ? 'Guardando...' : 'Guardar Resultados'}
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
