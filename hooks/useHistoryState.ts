import { useState, useEffect, useMemo } from 'react';
import { HistoryEntry, InventoryItem } from '@/types';
import { useInventory } from '@/contexts/InventoryContext';

export function useHistoryState() {
  const { isAuthenticated, getHistoryEntries } = useInventory();

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [expandedEntries, setExpandedEntries] = useState<Record<string, boolean>>({});
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  // Fetch history data
  useEffect(() => {
    const fetchHistory = async () => {
      // First get local history
      const savedHistory = JSON.parse(localStorage.getItem('calculationHistory') || '[]') as HistoryEntry[];

      setHistory(savedHistory);

      // Then try to get history from Google Sheets if authenticated
      if (isAuthenticated) {
        setIsLoadingHistory(true);
        try {
          const entries = await getHistoryEntries();
          if (entries && entries.length > 0) {
            setHistory(entries);
            // Update local storage with the latest from Sheets
            localStorage.setItem('calculationHistory', JSON.stringify(entries));
          }
        } catch (err) {
          console.error('Error fetching history:', err);
        } finally {
          setIsLoadingHistory(false);
        }
      }
    };

    fetchHistory();
  }, [isAuthenticated, getHistoryEntries]);

  // Handle expanding/collapsing history entries
  const toggleExpand = (id: string) => {
    setExpandedEntries(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Copy values to clipboard
  const copyValues = (items: InventoryItem[]): void => {
    const formattedText = items.map(item => `${item.name}: ${item.total} unidades`).join('\n');

    navigator.clipboard.writeText(formattedText);
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    }).format(date);
  };

  // Group history entries by month
  const groupedHistory = useMemo(() => {
    if (!history.length) return {};

    const grouped: Record<string, HistoryEntry[]> = {};

    history.forEach(entry => {
      const date = new Date(entry.timestamp);
      const monthYear = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;

      if (!grouped[monthYear]) {
        grouped[monthYear] = [];
      }

      grouped[monthYear].push(entry);
    });

    return grouped;
  }, [history]);

  // Get unique months for filter dropdown
  const availableMonths = useMemo(() => {
    return Object.keys(groupedHistory).sort((a, b) => b.localeCompare(a));
  }, [groupedHistory]);

  // Filter history based on search query and selected month
  const filteredHistory = useMemo(() => {
    if (!history.length) return [];

    let filtered = [...history];

    // Filter by month if not 'all'
    if (selectedMonth !== 'all') {
      filtered = filtered.filter(entry => {
        const date = new Date(entry.timestamp);
        const monthYear = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        return monthYear === selectedMonth;
      });
    }

    // Filter by search query (day of month)
    if (searchQuery.trim()) {
      const dayQuery = searchQuery.trim();
      filtered = filtered.filter(entry => {
        const date = new Date(entry.timestamp);
        const dayOfMonth = date.getDate().toString();
        return dayOfMonth === dayQuery || dayOfMonth.padStart(2, '0') === dayQuery;
      });
    }

    // Sort by date (newest first)
    return filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [history, searchQuery, selectedMonth]);

  // Format month for display
  const formatMonth = (monthYear: string): string => {
    const [year, month] = monthYear.split('-');
    const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    return new Intl.DateTimeFormat('es-ES', {
      month: 'long',
      year: 'numeric',
    }).format(date);
  };

  return {
    history,
    setHistory,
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
  };
}
