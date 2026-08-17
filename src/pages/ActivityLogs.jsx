import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import './Pages.css';

export default function ActivityLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const limit = 20;

    const loadLogs = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.getActivityLogs({ page, limit });
            setLogs(res.data || res || []);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to retrieve activity logs.');
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        loadLogs();
    }, [loadLogs]);

    return (
        <div className="page-container">
            <div className="page-header-row">
                <div>
                    <h2>Activity Logs</h2>
                    <p className="subtitle">Audit logs for system configuration and asset operations.</p>
                </div>
                <button className="btn-secondary" onClick={loadLogs} disabled={loading}>
                    Refresh
                </button>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}><h3>Loading activity logs...</h3></div>
            ) : error ? (
                <div className="auth-error">{error}</div>
            ) : logs.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <h3>No audit logs available</h3>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Timestamp</th>
                                    <th>Performed By</th>
                                    <th>Action</th>
                                    <th>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((item) => (
                                    <tr key={item.id}>
                                        <td><strong>#{item.id}</strong></td>
                                        <td>{new Date(item.createdAt).toLocaleString()}</td>
                                        <td>
                                            {item.user ? (
                                                <div>
                                                    <strong>{item.user.name}</strong>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.user.email} (ID: {item.userId})</div>
                                                </div>
                                            ) : (
                                                `User #${item.userId}`
                                            )}
                                        </td>
                                        <td>
                                            <span className="badge badge-assigned" style={{ fontSize: '0.8rem' }}>
                                                {item.action}
                                            </span>
                                        </td>
                                        <td>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                {item.details || '—'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="pagination-row">
                        <button
                            className="page-btn"
                            disabled={page <= 1}
                            onClick={() => setPage(p => p - 1)}
                        >
                            Previous
                        </button>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Page {page}</span>
                        <button
                            className="page-btn"
                            disabled={logs.length < limit}
                            onClick={() => setPage(p => p + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
