import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import './Pages.css';

export default function Inventory() {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [users, setUsers] = useState([]); // Loaded for assigning assets

    // Filtering & Search
    const [searchName, setSearchName] = useState('');
    const [searchCategory, setSearchCategory] = useState('');
    const [searchStatus, setSearchStatus] = useState('');

    // Modal state for Create / Edit Asset
    const [showAssetModal, setShowAssetModal] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [assetForm, setAssetForm] = useState({
        name: '',
        description: '',
        serialNumber: '',
        category: '',
        purchaseDate: '',
        purchaseCost: '',
        status: 'AVAILABLE'
    });

    // Modal state for Assigning Asset
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignForm, setAssignForm] = useState({
        assetId: '',
        employeeId: '',
        notes: ''
    });

    // Modal state for Sending to Maintenance
    const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
    const [maintenanceForm, setMaintenanceForm] = useState({
        assetId: '',
        description: '',
        priority: 'MEDIUM'
    });

    const [submitting, setSubmitting] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Prepare query filters
            const filters = { limit: 100 };
            if (searchName) filters.name = searchName;
            if (searchCategory) filters.category = searchCategory;
            if (searchStatus) filters.status = searchStatus;

            const [assetsRes, usersRes] = await Promise.all([
                api.getAssets(filters),
                api.getUsers()
            ]);

            setAssets(assetsRes.data || assetsRes || []);
            setUsers(usersRes.data || usersRes || []);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to fetch inventory.');
        } finally {
            setLoading(false);
        }
    }, [searchName, searchCategory, searchStatus]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleOpenAddModal = () => {
        setSelectedAsset(null);
        setAssetForm({
            name: '',
            description: '',
            serialNumber: '',
            category: '',
            purchaseDate: '',
            purchaseCost: '',
            status: 'AVAILABLE'
        });
        setShowAssetModal(true);
    };

    const handleOpenEditModal = (asset) => {
        setSelectedAsset(asset);
        setAssetForm({
            name: asset.name || '',
            description: asset.description || '',
            serialNumber: asset.serialNumber || '',
            category: asset.category || '',
            purchaseDate: asset.purchaseDate ? asset.purchaseDate.split('T')[0] : '',
            purchaseCost: asset.purchaseCost ? parseFloat(asset.purchaseCost).toString() : '',
            status: asset.status || 'AVAILABLE'
        });
        setShowAssetModal(true);
    };

    const handleAssetSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                ...assetForm,
                purchaseCost: assetForm.purchaseCost ? parseFloat(assetForm.purchaseCost) : null,
                purchaseDate: assetForm.purchaseDate ? new Date(assetForm.purchaseDate).toISOString() : null
            };

            if (selectedAsset) {
                await api.updateAsset(selectedAsset.id, payload);
            } else {
                await api.createAsset(payload);
            }
            setShowAssetModal(false);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to save asset details');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteAsset = async (id) => {
        if (!confirm('Are you sure you want to delete this asset?')) return;
        try {
            await api.deleteAsset(id);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to delete asset');
        }
    };

    // Assigning assets
    const handleOpenAssignModal = (asset) => {
        setAssignForm({
            assetId: asset.id,
            employeeId: '',
            notes: ''
        });
        setShowAssignModal(true);
    };

    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.createAssignment({
                assetId: assignForm.assetId,
                employeeId: parseInt(assignForm.employeeId, 10),
                notes: assignForm.notes
            });
            setShowAssignModal(false);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to assign asset');
        } finally {
            setSubmitting(false);
        }
    };

    // Maintenance requests
    const handleOpenMaintenanceModal = (asset) => {
        setMaintenanceForm({
            assetId: asset.id,
            description: '',
            priority: 'MEDIUM'
        });
        setShowMaintenanceModal(true);
    };

    const handleMaintenanceSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.createMaintenanceRequest({
                assetId: maintenanceForm.assetId,
                description: maintenanceForm.description,
                priority: maintenanceForm.priority
            });
            setShowMaintenanceModal(false);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to submit maintenance request');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header-row">
                <div>
                    <h2>Asset Inventory</h2>
                    <p className="subtitle">Search, filter, and manage corporate IT and office assets.</p>
                </div>
                <button className="btn-primary" onClick={handleOpenAddModal}>
                    + Add New Asset
                </button>
            </div>

            {/* Filters panel */}
            <div className="glass-card filters-card">
                <div className="filter-group">
                    <span className="filter-label">Search Name / SN</span>
                    <input
                        type="text"
                        className="input-control"
                        placeholder="Search assets..."
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <span className="filter-label">Category</span>
                    <select
                        className="input-control"
                        value={searchCategory}
                        onChange={(e) => setSearchCategory(e.target.value)}
                        style={{ minWidth: '150px' }}
                    >
                        <option value="">All Categories</option>
                        <option value="Laptop">Laptop</option>
                        <option value="Mobile">Mobile</option>
                        <option value="Monitor">Monitor</option>
                        <option value="Furniture">Furniture</option>
                        <option value="Peripherals">Peripherals</option>
                    </select>
                </div>

                <div className="filter-group">
                    <span className="filter-label">Status</span>
                    <select
                        className="input-control"
                        value={searchStatus}
                        onChange={(e) => setSearchStatus(e.target.value)}
                        style={{ minWidth: '150px' }}
                    >
                        <option value="">All Statuses</option>
                        <option value="AVAILABLE">Available</option>
                        <option value="ASSIGNED">Assigned</option>
                        <option value="UNDER_MAINTENANCE">Under Maintenance</option>
                        <option value="DAMAGED">Damaged</option>
                        <option value="RETIRED">Retired</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}><h3>Loading inventory...</h3></div>
            ) : error ? (
                <div className="auth-error">{error}</div>
            ) : assets.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <h3>No assets match the search criteria</h3>
                </div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Asset Details</th>
                                <th>Category</th>
                                <th>Purchase Cost</th>
                                <th>Status</th>
                                <th>Operations</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assets.map((item) => (
                                <tr key={item.id} style={{ opacity: item.isActive ? 1 : 0.5 }}>
                                    <td><strong>#{item.id}</strong></td>
                                    <td>
                                        <div><strong>{item.name}</strong></div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SN: {item.serialNumber || '—'}</div>
                                        {item.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>{item.description}</div>}
                                    </td>
                                    <td>{item.category || '—'}</td>
                                    <td>
                                        {item.purchaseCost ? (
                                            <div><strong>${parseFloat(item.purchaseCost).toFixed(2)}</strong></div>
                                        ) : (
                                            '—'
                                        )}
                                        {item.purchaseDate && (
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                {new Date(item.purchaseDate).toLocaleDateString()}
                                            </div>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`badge badge-${item.status?.toLowerCase().replace('_', '-')}`}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button className="btn-action-sm" onClick={() => handleOpenEditModal(item)}>
                                            Edit
                                        </button>
                                        {item.status === 'AVAILABLE' && (
                                            <button className="btn-action-sm" onClick={() => handleOpenAssignModal(item)}>
                                                Assign
                                            </button>
                                        )}
                                        {item.status !== 'UNDER_MAINTENANCE' && item.status !== 'RETIRED' && (
                                            <button className="btn-action-sm" onClick={() => handleOpenMaintenanceModal(item)}>
                                                Repair
                                            </button>
                                        )}
                                        <button
                                            className="btn-action-sm"
                                            style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                            onClick={() => handleDeleteAsset(item.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add / Edit Asset Modal */}
            {showAssetModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleAssetSubmit}>
                        <div className="modal-header">
                            <h3>{selectedAsset ? 'Edit Asset details' : 'Add New Asset'}</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowAssetModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-field">
                                <label className="form-label">Asset Name</label>
                                <input
                                    type="text"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    placeholder="e.g. Dell Latitude 7420"
                                    value={assetForm.name}
                                    onChange={(e) => setAssetForm(prev => ({ ...prev, name: e.target.value }))}
                                    required
                                />
                            </div>

                            <div className="form-grid-2">
                                <div className="form-field">
                                    <label className="form-label">Serial Number</label>
                                    <input
                                        type="text"
                                        className="input-control"
                                        style={{ width: '100%' }}
                                        placeholder="SN-XXXX"
                                        value={assetForm.serialNumber}
                                        onChange={(e) => setAssetForm(prev => ({ ...prev, serialNumber: e.target.value }))}
                                    />
                                </div>

                                <div className="form-field">
                                    <label className="form-label">Category</label>
                                    <select
                                        className="input-control"
                                        style={{ width: '100%' }}
                                        value={assetForm.category}
                                        onChange={(e) => setAssetForm(prev => ({ ...prev, category: e.target.value }))}
                                    >
                                        <option value="">-- Choose Category --</option>
                                        <option value="Laptop">Laptop</option>
                                        <option value="Mobile">Mobile</option>
                                        <option value="Monitor">Monitor</option>
                                        <option value="Furniture">Furniture</option>
                                        <option value="Peripherals">Peripherals</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-grid-2">
                                <div className="form-field">
                                    <label className="form-label">Purchase Cost ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="input-control"
                                        style={{ width: '100%' }}
                                        placeholder="0.00"
                                        value={assetForm.purchaseCost}
                                        onChange={(e) => setAssetForm(prev => ({ ...prev, purchaseCost: e.target.value }))}
                                    />
                                </div>

                                <div className="form-field">
                                    <label className="form-label">Purchase Date</label>
                                    <input
                                        type="date"
                                        className="input-control"
                                        style={{ width: '100%' }}
                                        value={assetForm.purchaseDate}
                                        onChange={(e) => setAssetForm(prev => ({ ...prev, purchaseDate: e.target.value }))}
                                    />
                                </div>
                            </div>

                            <div className="form-field">
                                <label className="form-label">Status</label>
                                <select
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={assetForm.status}
                                    onChange={(e) => setAssetForm(prev => ({ ...prev, status: e.target.value }))}
                                >
                                    <option value="AVAILABLE">Available</option>
                                    <option value="ASSIGNED">Assigned</option>
                                    <option value="UNDER_MAINTENANCE">Under Maintenance</option>
                                    <option value="DAMAGED">Damaged</option>
                                    <option value="RETIRED">Retired</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="input-control"
                                    style={{ minHeight: '60px', width: '100%' }}
                                    placeholder="Enter additional asset details..."
                                    value={assetForm.description}
                                    onChange={(e) => setAssetForm(prev => ({ ...prev, description: e.target.value }))}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowAssetModal(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Saving...' : 'Save Asset'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Assign Asset Modal */}
            {showAssignModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleAssignSubmit}>
                        <div className="modal-header">
                            <h3>Assign Asset</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowAssignModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-field">
                                <label className="form-label">Assign To (Employee)</label>
                                <select
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={assignForm.employeeId}
                                    onChange={(e) => setAssignForm(prev => ({ ...prev, employeeId: e.target.value }))}
                                    required
                                >
                                    <option value="">-- Select Employee --</option>
                                    {users.map(u => (
                                        <option key={u.id} value={u.employee?.id || u.id}>
                                            {u.name} ({u.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-field">
                                <label className="form-label">Notes / Instructions</label>
                                <textarea
                                    className="input-control"
                                    style={{ minHeight: '80px', width: '100%' }}
                                    placeholder="Enter details on assignment terms or logistics..."
                                    value={assignForm.notes}
                                    onChange={(e) => setAssignForm(prev => ({ ...prev, notes: e.target.value }))}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowAssignModal(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Assigning...' : 'Assign Asset'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Send to Maintenance Modal */}
            {showMaintenanceModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleMaintenanceSubmit}>
                        <div className="modal-header">
                            <h3>Send Asset to Repair</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowMaintenanceModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-field">
                                <label className="form-label">Repair Priority</label>
                                <select
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={maintenanceForm.priority}
                                    onChange={(e) => setMaintenanceForm(prev => ({ ...prev, priority: e.target.value }))}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="CRITICAL">Critical</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label className="form-label">Describe Fault / Damage</label>
                                <textarea
                                    className="input-control"
                                    style={{ minHeight: '80px', width: '100%' }}
                                    placeholder="Describe the defect..."
                                    value={maintenanceForm.description}
                                    onChange={(e) => setMaintenanceForm(prev => ({ ...prev, description: e.target.value }))}
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowMaintenanceModal(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Submitting...' : 'Send to Maintenance'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
