import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import './Pages.css';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [roles, setRoles] = useState([]);
    const [departments, setDepartments] = useState([]);

    // Filters & Search
    const [filterRole, setFilterRole] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [searchEmail, setSearchEmail] = useState('');
    const [searchId, setSearchId] = useState('');

    // Modal state for Add User
    const [showAddModal, setShowAddModal] = useState(false);
    const [addForm, setAddForm] = useState({
        name: '',
        email: '',
        password: '',
        roleId: 3,
        departmentId: 1
    });

    // Modal state for Edit User
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [editForm, setEditForm] = useState({
        name: '',
        email: '',
        roleId: '',
        departmentId: ''
    });

    const [submitting, setSubmitting] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const queryParams = { page: 1, limit: 100 };
            if (filterRole) queryParams.roleId = parseInt(filterRole, 10);
            if (filterDept) queryParams.departmentId = parseInt(filterDept, 10);

            const [usersRes, rolesRes, deptsRes] = await Promise.all([
                api.getUsers(queryParams),
                api.getRoles(),
                api.getDepartments()
            ]);

            setUsers(usersRes.data || usersRes || []);
            setRoles(rolesRes.data || rolesRes || []);
            setDepartments(deptsRes.data || deptsRes || []);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to load user directory.');
        } finally {
            setLoading(false);
        }
    }, [filterRole, filterDept]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSearchByEmail = async (e) => {
        e.preventDefault();
        if (!searchEmail) {
            loadData();
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await api.getUserByEmail(searchEmail);
            const user = res.user || res;
            setUsers(user ? [user] : []);
        } catch (err) {
            setError(err.message || 'User not found by email.');
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearchById = async (e) => {
        e.preventDefault();
        if (!searchId) {
            loadData();
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await api.getUserById(parseInt(searchId, 10));
            const user = res.user || res;
            setUsers(user ? [user] : []);
        } catch (err) {
            setError(err.message || 'User not found by ID.');
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.register(addForm);
            setShowAddModal(false);
            setAddForm({ name: '', email: '', password: '', roleId: 3, departmentId: 1 });
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to add user');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditOpen = (user) => {
        setSelectedUser(user);
        setEditForm({
            name: user.name,
            email: user.email,
            roleId: user.roleId,
            departmentId: user.employee?.departmentId || user.departmentId || ''
        });
        setShowEditModal(true);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!selectedUser) return;
        setSubmitting(true);
        try {
            await api.updateUser(selectedUser.id, {
                name: editForm.name,
                email: editForm.email,
                roleId: parseInt(editForm.roleId, 10),
                departmentId: editForm.departmentId ? parseInt(editForm.departmentId, 10) : null
            });
            setShowEditModal(false);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to update user');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!confirm('Are you sure you want to deactivate this user?')) return;
        try {
            await api.deleteUser(id);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to deactivate user');
        }
    };

    return (
        <div className="page-container">
            <div className="page-header-row">
                <div>
                    <h2>Users Directory</h2>
                    <p className="subtitle">Manage user accounts, departments, and security roles.</p>
                </div>
                <button className="btn-primary" onClick={() => setShowAddModal(true)}>
                    + Add New User
                </button>
            </div>

            {/* Search and Filters */}
            <div className="glass-card filters-card">
                <form onSubmit={handleSearchByEmail} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
                    <div className="filter-group">
                        <span className="filter-label">Search Email</span>
                        <input
                            type="email"
                            className="input-control"
                            placeholder="Find by email..."
                            value={searchEmail}
                            onChange={(e) => setSearchEmail(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>Find</button>
                </form>

                <form onSubmit={handleSearchById} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
                    <div className="filter-group">
                        <span className="filter-label">Search ID</span>
                        <input
                            type="number"
                            className="input-control"
                            placeholder="Find by ID..."
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                            style={{ minWidth: '100px' }}
                        />
                    </div>
                    <button type="submit" className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>Find</button>
                </form>

                <div className="filter-group" style={{ marginLeft: 'auto' }}>
                    <span className="filter-label">Role Filter</span>
                    <select
                        className="input-control"
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                        style={{ minWidth: '150px' }}
                    >
                        <option value="">All Roles</option>
                        {roles.map(r => (
                            <option key={r.id} value={r.id}>{r.position}</option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <span className="filter-label">Department Filter</span>
                    <select
                        className="input-control"
                        value={filterDept}
                        onChange={(e) => setFilterDept(e.target.value)}
                        style={{ minWidth: '150px' }}
                    >
                        <option value="">All Departments</option>
                        {departments.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}><h3>Loading users...</h3></div>
            ) : error ? (
                <div className="auth-error">{error}</div>
            ) : users.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <h3>No users found</h3>
                </div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Department</th>
                                <th>Registered</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((item) => (
                                <tr key={item.id} style={{ opacity: item.isDeactivated ? 0.5 : 1 }}>
                                    <td><strong>#{item.id}</strong></td>
                                    <td><strong>{item.name}</strong> {item.isDeactivated && <span style={{ fontSize: '0.75rem', color: '#ef4444' }}>(Deactivated)</span>}</td>
                                    <td>{item.email}</td>
                                    <td>
                                        <span className="badge badge-assigned">
                                            {roles.find(r => r.id === item.roleId)?.position || `Role #${item.roleId}`}
                                        </span>
                                    </td>
                                    <td>
                                        {departments.find(d => d.id === (item.employee?.departmentId || item.departmentId))?.name || '—'}
                                    </td>
                                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        {!item.isDeactivated && (
                                            <>
                                                <button
                                                    className="btn-action-sm"
                                                    onClick={() => handleEditOpen(item)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn-action-sm"
                                                    style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                                    onClick={() => handleDeleteUser(item.id)}
                                                >
                                                    Deactivate
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add User Modal */}
            {showAddModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleAddSubmit}>
                        <div className="modal-header">
                            <h3>Add New User</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowAddModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-field">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={addForm.name}
                                    onChange={(e) => setAddForm(prev => ({ ...prev, name: e.target.value }))}
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={addForm.email}
                                    onChange={(e) => setAddForm(prev => ({ ...prev, email: e.target.value }))}
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={addForm.password}
                                    onChange={(e) => setAddForm(prev => ({ ...prev, password: e.target.value }))}
                                    required
                                />
                            </div>

                            <div className="form-grid-2">
                                <div className="form-field">
                                    <label className="form-label">Role</label>
                                    <select
                                        className="input-control"
                                        style={{ width: '100%' }}
                                        value={addForm.roleId}
                                        onChange={(e) => setAddForm(prev => ({ ...prev, roleId: parseInt(e.target.value, 10) }))}
                                    >
                                        {roles.map(r => (
                                            <option key={r.id} value={r.id}>{r.position}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-field">
                                    <label className="form-label">Department</label>
                                    <select
                                        className="input-control"
                                        style={{ width: '100%' }}
                                        value={addForm.departmentId}
                                        onChange={(e) => setAddForm(prev => ({ ...prev, departmentId: parseInt(e.target.value, 10) }))}
                                    >
                                        {departments.map(d => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowAddModal(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Creating...' : 'Create Account'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleEditSubmit}>
                        <div className="modal-header">
                            <h3>Edit User Account</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowEditModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-field">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={editForm.name}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    value={editForm.email}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                                    required
                                />
                            </div>

                            <div className="form-grid-2">
                                <div className="form-field">
                                    <label className="form-label">Role</label>
                                    <select
                                        className="input-control"
                                        style={{ width: '100%' }}
                                        value={editForm.roleId}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, roleId: e.target.value }))}
                                    >
                                        {roles.map(r => (
                                            <option key={r.id} value={r.id}>{r.position}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-field">
                                    <label className="form-label">Department</label>
                                    <select
                                        className="input-control"
                                        style={{ width: '100%' }}
                                        value={editForm.departmentId}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, departmentId: e.target.value }))}
                                    >
                                        <option value="">None / Unassigned</option>
                                        {departments.map(d => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowEditModal(false)}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
