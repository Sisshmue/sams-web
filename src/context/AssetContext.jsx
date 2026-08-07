/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
import { createContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export const AssetContext = createContext();

export function AssetProvider({ children }) {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // We wrap loadAssets in useCallback so it doesn't get recreated on every render
    const loadAssets = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch up to 100 assets so we have a good view for our dashboard
            const response = await api.getAssets({ limit: 100 });
            // The API returns { data: [...] } or direct array. Let's handle both.
            const assetList = response.data || response || [];
            setAssets(assetList);
        } catch (err) {
            console.error('Failed to load assets:', err);
            setError(err.message || 'Failed to fetch assets from the server.');
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch initial assets when the app mounts
    useEffect(() => {
        loadAssets();
    }, [loadAssets]);

    // Add a new asset and reload the list
    const addAsset = async (assetData) => {
        setLoading(true);
        try {
            await api.createAsset(assetData);
            await loadAssets(); // Refresh from backend
        } catch (err) {
            setError(err.message || 'Failed to create asset');
            setLoading(false);
            throw err;
        }
    };

    // Update status (e.g. sending to maintenance or assigning)
    const updateAssetStatus = async (id, status) => {
        try {
            await api.updateAssetStatus(id, status);
            // Optimistically update local state or fetch again
            await loadAssets();
        } catch (err) {
            setError(err.message || 'Failed to update asset status');
            throw err;
        }
    };

    // Delete an asset
    const deleteAsset = async (id) => {
        try {
            await api.deleteAsset(id);
            await loadAssets();
        } catch (err) {
            setError(err.message || 'Failed to delete asset');
            throw err;
        }
    };

    return (
        <AssetContext.Provider value={{
            assets,
            loading,
            error,
            loadAssets,
            addAsset,
            updateAssetStatus,
            deleteAsset
        }}>
            {children}
        </AssetContext.Provider>
    );
}
