import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

/**
 * Generic hook to drive a CRUD listing page.
 * @param {object} service - object with getAll, create, update, remove
 * @param {string} entityLabel - human readable label, e.g. "Student"
 */
export const useCrud = (service, entityLabel = 'Item') => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await service.getAll();
      setItems(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const createItem = useCallback(
    async (payload) => {
      const created = await service.create(payload);
      toast.success(`${entityLabel} created successfully`);
      await fetchAll();
      return created;
    },
    [service, entityLabel, fetchAll]
  );

  const updateItem = useCallback(
    async (id, payload) => {
      const updated = await service.update(id, payload);
      toast.success(`${entityLabel} updated successfully`);
      await fetchAll();
      return updated;
    },
    [service, entityLabel, fetchAll]
  );

  const deleteItem = useCallback(
    async (id, displayName = '') => {
      const result = await Swal.fire({
        title: `Delete ${entityLabel}?`,
        text: displayName
          ? `This will permanently remove "${displayName}". This action cannot be undone.`
          : 'This action cannot be undone.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        background: 'var(--navy-900, #0b1330)',
        color: 'var(--text-primary, #f3f5fc)',
        confirmButtonColor: '#f87171',
        cancelButtonColor: 'rgba(255,255,255,0.15)',
        customClass: { popup: 'swal-glass-popup' },
      });

      if (!result.isConfirmed) return false;

      try {
        await service.remove(id);
        toast.success(`${entityLabel} deleted`);
        await fetchAll();
        return true;
      } catch (err) {
        toast.error(err.message || `Failed to delete ${entityLabel.toLowerCase()}`);
        return false;
      }
    },
    [service, entityLabel, fetchAll]
  );

  const filteredItems = useMemo(() => {
    if (!searchTerm.trim()) return items;
    const q = searchTerm.toLowerCase();
    return items.filter((item) =>
      Object.values(item).some((val) => String(val ?? '').toLowerCase().includes(q))
    );
  }, [items, searchTerm]);

  return {
    items: filteredItems,
    rawItems: items,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    refetch: fetchAll,
    createItem,
    updateItem,
    deleteItem,
  };
};

export default useCrud;
