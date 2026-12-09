import { useEffect, useState } from 'react';
import axios from 'axios';
import { getProducts } from '../api/products';

const CONDITION_CLASSES = {
  A: 'condition-a',
  B: 'condition-b',
  C: 'condition-c',
  E: 'condition-e',
};

export function getConditionClass(condition) {
  const key = String(condition ?? '').trim().toUpperCase();
  return CONDITION_CLASSES[key] || 'condition-default';
}

export function filterProductsByName(products, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return products;
  }
  return products.filter((product) =>
    product.name?.toLowerCase().includes(normalized)
  );
}

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await getProducts({ signal: controller.signal });
        setProducts(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError') {
          return;
        }
        const message =
          err.response?.data?.message ||
          err.message ||
          'პროდუქტების წამოღება ვერ მოხერხდა';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      controller.abort();
    };
  }, [reloadKey]);

  return { products, setProducts, loading, error, reload };
}
