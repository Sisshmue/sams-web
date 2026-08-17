import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import './Pages.css';

export default function Assignments() {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'active', 'returned'
    
    // Modal state
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [returnNotes, setReturnNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const loadAssignments = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const queryParams = { limit: 100 };
            if (filterStatus === 'active') {
                queryParams.returnedAt = 'null';
            }
            const res = await api.getAssignments(queryParams);
            let list = res.data || res || [];
            
            // If we filter on client-side for 'returned' vs 'active' to ensure full coverage
            if (filterStatus === 'returned') {
                list = list.filter(a => a.returnedAt !== null);
            } else if (filterStatus === 'active') {
                list = list.filter(a => a.returnedAt === null);
            }

            setAssignments(list);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to fetch assignments.');
        } finally {
            setLoading(false);
        }
    }, [filterStatus]);

    useEffect(() => {
        loadAssignments();
    }, [loadAssignments]);

    const handleOpenReturnModal = (assignment) => {
        setSelectedAssignment(assignment);
        setReturnNotes('');
        setShowReturnModal(true);
    };

    const handleReturnSubmit = async (e) => {
        e.preventDefault();
        if (!selectedAssignment) return;
        setSubmitting(true);
        try {
            await api.returnAssignment(selectedAssignment.id, returnNotes);
            setShowReturnModal(false);
            loadAssignments();
        } catch (err) {
            alert(err.message || 'Failed to return asset');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header-row">
                <div>
                    <h2>Asset Assignments</h2>
                    <p className="subtitle">Track history and return company assets.</p>
                </div>
            </div>

            <div className="tab-row">
                <button
                    className={`tab-btn ${filterStatus === 'all' ? 'active' : ''}`}
                    onClick={() => setFilterStatus('all')}
                >
                    All Assignments
                </button>
                <button
                    className={`tab-btn ${filterStatus === 'active' ? 'active' : ''}`}
                    onClick={() => setFilterStatus('active')}
                >
                    Active (Unreturned)
                </button>
                <button
                    className={`tab-btn ${filterStatus === 'returned' ? 'active' : ''}`}
                    onClick={() => setFilterStatus('returned')}
                >
                    Returned
                </button>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}><h3>Loading assignments...</h3></div>
            ) : error ? (
                <div className="auth-error">{error}</div>
            ) : assignments.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <h3>No assignments found</h3>
                </div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Asset</th>
                                <th>Assigned To</th>
                                <th>Assigned Date</th>
                                <th>Status</th>
                                <th>Notes</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignments.map((item) => (
                                <tr key={item.id}>
                                    <td><strong>#{item.id}</strong></td>
                                    <td>
                                        <div><strong>{item.asset?.name || `Asset #${item.assetId}`}</strong></div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SN: {item.asset?.serialNumber}</div>
                                    </td>
                                    <td>
                                        <div><strong>{item.employee?.user?.name || `Employee #${item.employeeId}`}</strong></div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.employee?.user?.email}</div>
                                    </td>
                                    <td>{new Date(item.assignedAt).toLocaleDateString()}</td>
                                    <td>
                                        {item.returnedAt ? (
                                            <span className="badge badge-available">Returned</span>
                                        ) : (
                                            <span className="badge badge-assigned">Active Assignment</span>
                                        )}
                                    </td>
                                    <td>
                                        <div>{item.notes || '—'}</div>
                                        {item.returnedAt && (
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                                Returned {new Date(item.returnedAt).toLocaleDateString()}
                                            </div>
                                        )}
                                    </td>
                                    <td>
                                        {!item.returnedAt && (
                                            <button
                                                className="btn-action-sm"
                                                onClick={() => handleOpenReturnModal(item)}
                                            >
                                                Return Asset
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Return Asset Modal */}
            {showReturnModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleReturnSubmit}>
                        <div className="modal-header">
                            <h3>Return Asset</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowReturnModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>Are you sure you want to mark <strong>{selectedAssignment?.asset?.name}</strong> as returned?</p>
                            <div className="form-field">
                                <label className="form-label">Return Notes</label>
                                <textarea
                                    className="input-control"
                                    style={{ minHeight: '80px', width: '100%' }}
                                    placeholder="Enter details on asset condition..."
                                    value={returnNotes}
                                    onChange={(e) => setReturnNotes(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowReturnModal(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Processing...' : 'Confirm Return'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
