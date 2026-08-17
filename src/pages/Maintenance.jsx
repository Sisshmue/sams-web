import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import './Pages.css';

export default function Maintenance() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [technicians, setTechnicians] = useState([]);
    const [assets, setAssets] = useState([]);

    // Filters state
    const [filterStatus, setFilterStatus] = useState('');
    const [filterPriority, setFilterPriority] = useState('');

    // Modal state for Creating Request
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createForm, setCreateForm] = useState({
        assetId: '',
        description: '',
        priority: 'MEDIUM'
    });

    // Modal state for Assigning Technician
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [assignedTo, setAssignedTo] = useState('');

    // Modal state for Completing Request
    const [showCompleteModal, setShowCompleteModal] = useState(false);
    const [completeCost, setCompleteCost] = useState('');

    const [submitting, setSubmitting] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const queryParams = { page: 1, limit: 100 };
            if (filterStatus) queryParams.status = filterStatus;
            if (filterPriority) queryParams.priority = filterPriority;

            const [reqsRes, assetsRes] = await Promise.all([
                api.getMaintenanceRequests(queryParams),
                api.getAssets({ limit: 100 })
            ]);

            setRequests(reqsRes.data || reqsRes || []);
            setAssets(assetsRes.data || assetsRes || []);

            // Fetch technicians (roleId: 2)
            try {
                const techsRes = await api.getUsers({ roleId: 2 });
                setTechnicians(techsRes.data || techsRes || []);
            } catch (err) {
                console.warn('Could not fetch technicians list:', err);
            }

        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to load maintenance records.');
        } finally {
            setLoading(false);
        }
    }, [filterStatus, filterPriority]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.createMaintenanceRequest({
                assetId: parseInt(createForm.assetId, 10),
                description: createForm.description,
                priority: createForm.priority
            });
            setShowCreateModal(false);
            setCreateForm({ assetId: '', description: '', priority: 'MEDIUM' });
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to create request');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        if (!selectedRequest) return;
        setSubmitting(true);
        try {
            await api.updateMaintenanceRequest(selectedRequest.id, {
                status: 'IN_PROGRESS',
                assignedTo: parseInt(assignedTo, 10)
            });
            setShowAssignModal(false);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to assign technician');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCompleteSubmit = async (e) => {
        e.preventDefault();
        if (!selectedRequest) return;
        setSubmitting(true);
        try {
            await api.updateMaintenanceRequest(selectedRequest.id, {
                status: 'COMPLETED',
                cost: parseFloat(completeCost)
            });
            setShowCompleteModal(false);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to complete maintenance');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header-row">
                <div>
                    <h2>Maintenance Requests</h2>
                    <p className="subtitle">Report issues, assign technicians, and log repair costs.</p>
                </div>
                <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
                    + Request Maintenance
                </button>
            </div>

            {/* Filter controls */}
            <div className="glass-card filters-card">
                <div className="filter-group">
                    <span className="filter-label">Status</span>
                    <select
                        className="input-control"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        style={{ minWidth: '150px' }}
                    >
                        <option value="">All Statuses</option>
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                    </select>
                </div>

                <div className="filter-group">
                    <span className="filter-label">Priority</span>
                    <select
                        className="input-control"
                        value={filterPriority}
                        onChange={(e) => setFilterPriority(e.target.value)}
                        style={{ minWidth: '150px' }}
                    >
                        <option value="">All Priorities</option>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}><h3>Loading maintenance requests...</h3></div>
            ) : error ? (
                <div className="auth-error">{error}</div>
            ) : requests.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <h3>No maintenance records found</h3>
                </div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Asset</th>
                                <th>Description</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Assigned Tech</th>
                                <th>Cost</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map((item) => (
                                <tr key={item.id}>
                                    <td><strong>#{item.id}</strong></td>
                                    <td>
                                        <div><strong>{item.asset?.name || `Asset #${item.assetId}`}</strong></div>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                            SN: {item.asset?.serialNumber || '—'}
                                        </span>
                                    </td>
                                    <td style={{ maxWidth: '250px', wordBreak: 'break-word' }}>
                                        {item.description}
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                            Requested {new Date(item.createdAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge badge-priority-${item.priority?.toLowerCase()}`}>
                                            {item.priority}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge badge-${item.status?.toLowerCase().replace('_', '-')}`}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td>
                                        {item.technician?.user ? (
                                            <strong>{item.technician.user.name}</strong>
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Unassigned</span>
                                        )}
                                    </td>
                                    <td>
                                        {item.cost !== null && item.cost !== undefined ? (
                                            <strong>${parseFloat(item.cost).toFixed(2)}</strong>
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td>
                                        {item.status === 'PENDING' && (
                                            <button
                                                className="btn-action-sm"
                                                onClick={() => {
                                                    setSelectedRequest(item);
                                                    setAssignedTo(technicians[0]?.employee?.id || '');
                                                    setShowAssignModal(true);
                                                }}
                                            >
                                                Assign Tech
                                            </button>
                                        )}
                                        {item.status === 'IN_PROGRESS' && (
                                            <button
                                                className="btn-action-sm"
                                                onClick={() => {
                                                    setSelectedRequest(item);
                                                    setCompleteCost('');
                                                    setShowCompleteModal(true);
                                                }}
                                            >
                                                Complete
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create Maintenance Request Modal */}
            {showCreateModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleCreateSubmit}>
                        <div className="modal-header">
                            <h3>Request Maintenance</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowCreateModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-field">
                                <label className="form-label">Select Asset</label>
                                <select
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={createForm.assetId}
                                    onChange={(e) => setCreateForm(prev => ({ ...prev, assetId: e.target.value }))}
                                    required
                                >
                                    <option value="">-- Choose Asset --</option>
                                    {assets.map(a => (
                                        <option key={a.id} value={a.id}>{a.name} (SN: {a.serialNumber})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-field">
                                <label className="form-label">Priority</label>
                                <select
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={createForm.priority}
                                    onChange={(e) => setCreateForm(prev => ({ ...prev, priority: e.target.value }))}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="CRITICAL">Critical</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label className="form-label">Problem Description</label>
                                <textarea
                                    className="input-control"
                                    style={{ minHeight: '100px', width: '100%' }}
                                    placeholder="Describe the issue in detail..."
                                    value={createForm.description}
                                    onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowCreateModal(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Submitting...' : 'Submit Request'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Assign Technician Modal */}
            {showAssignModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleAssignSubmit}>
                        <div className="modal-header">
                            <h3>Assign Technician</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowAssignModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>Select a technician to handle repair job for <strong>{selectedRequest?.asset?.name}</strong>.</p>
                            <div className="form-field">
                                <label className="form-label">Technician</label>
                                <select
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={assignedTo}
                                    onChange={(e) => setAssignedTo(e.target.value)}
                                    required
                                >
                                    <option value="">-- Select Technician --</option>
                                    {technicians.map(t => (
                                        <option key={t.id} value={t.id}>{t.name} (Email: {t.email})</option>
                                    ))}
                                </select>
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
                                {submitting ? 'Assigning...' : 'Assign & Start Work'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Complete Maintenance Modal */}
            {showCompleteModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleCompleteSubmit}>
                        <div className="modal-header">
                            <h3>Complete Maintenance</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowCompleteModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>Enter the resolution cost to complete repair for <strong>{selectedRequest?.asset?.name}</strong>.</p>
                            <div className="form-field">
                                <label className="form-label">Repair Cost ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    placeholder="0.00"
                                    value={completeCost}
                                    onChange={(e) => setCompleteCost(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowCompleteModal(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Completing...' : 'Mark Completed'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
