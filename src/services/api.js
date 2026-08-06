const BASE_URL = 'http://localhost:3000';

async function request(endpoint, options = {}) {
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjcsInJvbGVJZCI6MSwiaWF0IjoxNzg2MDI2MzkzLCJleHAiOjE3ODYyODU1OTN9.WksbGuACM9kMDIMKoQ8stGC_Av_whX1KZI9k9dnpD5o';
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
    }
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const errorDate = await response.json().catch(() => ({}));
        throw new Error(errorDate.message || `API request failed: ${response.statusText}`);
    }
    if (response.status === 204) return null;
    return response.json();
}

export const api = {
    getAssets: (filters = {}) => {
        const query = new URLSearchParams(filters).toString();
        return request(`/asset?${query}`);
    },

    getAssetById: (id) =>
        request(`/asset/${id}`),

    createAsset: (assetData) =>
        request('/asset', {
            method: 'POST',
            body: JSON.stringify(assetData)
        }),
    updateAsset: (id, assetData) =>
        request(`/asset/${id}`, {
            method: 'PUT',
            body: JSON.stringify(assetData)
        }),
    updateAssetStatus: (id, status) =>
        request(`/asset/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        }),
    deleteAsset: (id) =>
        request(`/asset/${id}`, {
            method: 'DELETE'
        })
}