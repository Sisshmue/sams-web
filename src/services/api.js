const BASE_URL = 'http://localhost:3000';

async function request(endpoint, options = {}) {
    const localToken = localStorage.getItem('authToken');
    const token = localToken || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjcsInJvbGVJZCI6MSwiaWF0IjoxNzg2MDI2MzkzLCJleHAiOjE3ODYyODU1OTN9.WksbGuACM9kMDIMKoQ8stGC_Av_whX1KZI9k9dnpD5o';
    
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
    };

    if (options.method === 'GET' || options.method === 'HEAD') {
        delete options.body;
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API request failed: ${response.statusText}`);
    }
    if (response.status === 204) return null;
    return response.json();
}

export const api = {
    // Auth
    login: (credentials) =>
        request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        }),
    register: (userData) =>
        request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        }),

    // Assets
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
        }),

    // Assignments
    getAssignments: (filters = {}) => {
        const query = new URLSearchParams(filters).toString();
        return request(`/assignment?${query}`);
    },
    createAssignment: (assignmentData) =>
        request('/assignment', {
            method: 'POST',
            body: JSON.stringify(assignmentData)
        }),
    returnAssignment: (id, notes) =>
        request(`/assignment/${id}/return`, {
            method: 'PATCH',
            body: JSON.stringify({ notes })
        }),

    // Maintenance
    getMaintenanceRequests: (filters = {}) => {
        const query = new URLSearchParams(filters).toString();
        return request(`/maintenance?${query}`);
    },
    getMaintenanceRequestById: (id) =>
        request(`/maintenance/${id}`),
    createMaintenanceRequest: (maintenanceData) =>
        request('/maintenance', {
            method: 'POST',
            body: JSON.stringify(maintenanceData)
        }),
    updateMaintenanceRequest: (id, updateData) =>
        request(`/maintenance/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        }),

    // Departments
    getDepartments: () =>
        request('/department'),
    getDepartmentById: (id) =>
        request(`/department/${id}`),
    createDepartment: (deptData) =>
        request('/department', {
            method: 'POST',
            body: JSON.stringify(deptData)
        }),
    updateDepartment: (id, deptData) =>
        request(`/department/${id}`, {
            method: 'PUT',
            body: JSON.stringify(deptData)
        }),
    deleteDepartment: (id) =>
        request(`/department/${id}`, {
            method: 'DELETE'
        }),

    // Users
    getUsers: (filters = {}) =>
        request('/user/getUsers', {
            method: 'POST',
            body: JSON.stringify(filters)
        }),
    getUserById: (id) =>
        request('/user/getUserById', {
            method: 'POST',
            body: JSON.stringify({ id })
        }),
    getUserByEmail: (email) =>
        request('/user/getUserByEmail', {
            method: 'POST',
            body: JSON.stringify({ email })
        }),
    updateUser: (userId, data) =>
        request('/user/updateUser', {
            method: 'POST',
            body: JSON.stringify({ userId, data })
        }),
    deleteUser: (id) =>
        request('/user/deleteUser', {
            method: 'POST',
            body: JSON.stringify({ id })
        }),

    // Roles (GET endpoints exist, but POST routes added for body transmission)
    getRoles: () =>
        request('/user/getRoles'),
    createRole: (data) =>
        request('/user/createRole', {
            method: 'POST',
            body: JSON.stringify({ data })
        }),
    updateRole: (id, data) =>
        request('/user/updateRole', {
            method: 'POST',
            body: JSON.stringify({ id, data })
        }),
    deleteRole: (id) =>
        request('/user/deleteRole', {
            method: 'POST',
            body: JSON.stringify({ id })
        }),

    // Activity Logs
    getActivityLogs: (filters = {}) => {
        const query = new URLSearchParams(filters).toString();
        return request(`/activity-log?${query}`);
    }
};