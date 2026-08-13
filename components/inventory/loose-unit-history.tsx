'use client';

interface LooseUnitHistoryProps {
  history: number[];
  total: number;
}

export function LooseUnitHistory({ history, total }: LooseUnitHistoryProps) {
  if (!history || history.length === 0) {
    return null;
  }

  return (
    <div className='mt-2 text-sm bg-gray-50 p-2 rounded'>
      <p className='font-medium mb-1'>Adiciones:</p>
      <div className='flex flex-wrap gap-1'>
        {history.map((value, idx) => (
          <span key={idx} className='bg-gray-200 px-2 py-0.5 rounded text-xs'>
            +{value}
          </span>
        ))}
      </div>
      <p className='mt-1'>
        <strong>Total unidades sueltas:</strong> {total || 0}
      </p>
    </div>
  );
}
