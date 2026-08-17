import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import './Pages.css';

export default function DepartmentsRoles() {
    const [departments, setDepartments] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modals state for Dept
    const [showDeptModal, setShowDeptModal] = useState(false);
    const [editDeptId, setEditDeptId] = useState(null);
    const [deptForm, setDeptForm] = useState({ name: '' });

    // Modals state for Role
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [editRoleId, setEditRoleId] = useState(null);
    const [roleForm, setRoleForm] = useState({ position: '' });

    const [submitting, setSubmitting] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [deptsRes, rolesRes] = await Promise.all([
                api.getDepartments(),
                api.getRoles()
            ]);
            setDepartments(deptsRes.data || deptsRes || []);
            setRoles(rolesRes.data || rolesRes || []);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to load department or roles data.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Departments handlers
    const handleOpenDeptAdd = () => {
        setEditDeptId(null);
        setDeptForm({ name: '' });
        setShowDeptModal(true);
    };

    const handleOpenDeptEdit = (dept) => {
        setEditDeptId(dept.id);
        setDeptForm({ name: dept.name });
        setShowDeptModal(true);
    };

    const handleDeptSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editDeptId) {
                await api.updateDepartment(editDeptId, deptForm);
            } else {
                await api.createDepartment(deptForm);
            }
            setShowDeptModal(false);
            loadData();
        } catch (err) {
            alert(err.message || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeptDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this department?')) return;
        try {
            await api.deleteDepartment(id);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to delete department');
        }
    };

    // Roles handlers
    const handleOpenRoleAdd = () => {
        setEditRoleId(null);
        setRoleForm({ position: '' });
        setShowRoleModal(true);
    };

    const handleOpenRoleEdit = (role) => {
        setEditRoleId(role.id);
        setRoleForm({ position: role.position });
        setShowRoleModal(true);
    };

    const handleRoleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editRoleId) {
                await api.updateRole(editRoleId, { position: roleForm.position });
            } else {
                await api.createRole({ position: roleForm.position });
            }
            setShowRoleModal(false);
            loadData();
        } catch (err) {
            alert(err.message || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleRoleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this role?')) return;
        try {
            await api.deleteRole(id);
            loadData();
        } catch (err) {
            alert(err.message || 'Failed to delete role');
        }
    };

    return (
        <div className="page-container">
            <div className="page-header-row">
                <div>
                    <h2>Departments & Roles</h2>
                    <p className="subtitle">Configure corporate departments and access authorization roles.</p>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}><h3>Loading management board...</h3></div>
            ) : error ? (
                <div className="auth-error">{error}</div>
            ) : (
                <div className="split-layout">
                    {/* Departments Section */}
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3>Departments</h3>
                            <button className="btn-action-sm" onClick={handleOpenDeptAdd} style={{ margin: 0 }}>
                                + Add Dept
                            </button>
                        </div>
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {departments.map((dept) => (
                                        <tr key={dept.id}>
                                            <td><strong>#{dept.id}</strong></td>
                                            <td><strong>{dept.name}</strong></td>
                                            <td style={{ textAlign: 'right' }}>
                                                <button className="btn-action-sm" onClick={() => handleOpenDeptEdit(dept)}>
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn-action-sm"
                                                    style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                                    onClick={() => handleDeptDelete(dept.id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Roles Section */}
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3>Security Roles</h3>
                            <button className="btn-action-sm" onClick={handleOpenRoleAdd} style={{ margin: 0 }}>
                                + Add Role
                            </button>
                        </div>
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Position / Title</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {roles.map((role) => (
                                        <tr key={role.id}>
                                            <td><strong>#{role.id}</strong></td>
                                            <td>
                                                <span className="badge badge-assigned" style={{ fontSize: '0.85rem' }}>
                                                    {role.position}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <button className="btn-action-sm" onClick={() => handleOpenRoleEdit(role)}>
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn-action-sm"
                                                    style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                                                    onClick={() => handleRoleDelete(role.id)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Department Modal */}
            {showDeptModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleDeptSubmit}>
                        <div className="modal-header">
                            <h3>{editDeptId ? 'Edit Department' : 'Create Department'}</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowDeptModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-field">
                                <label className="form-label">Department Name</label>
                                <input
                                    type="text"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    placeholder="e.g. Finance, Product"
                                    value={deptForm.name}
                                    onChange={(e) => setDeptForm({ name: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-secondary" onClick={() => setShowDeptModal(false)} disabled={submitting}>
                                Cancel
                            </button>
                            <button type="submit" className="btn-primary" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Role Modal */}
            {showRoleModal && (
                <div className="modal-overlay">
                    <form className="modal-card" onSubmit={handleRoleSubmit}>
                        <div className="modal-header">
                            <h3>{editRoleId ? 'Edit Role' : 'Create Role'}</h3>
                            <button
                                type="button"
                                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer' }}
                                onClick={() => setShowRoleModal(false)}
                            >
                                &times;
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-field">
                                <label className="form-label">Role Title</label>
                                <input
                                    type="text"
                                    className="input-control"
                                    style={{ width: '100%' }}
                                    placeholder="e.g. Lead Engineer, Sysops"
                                    value={roleForm.position}
                                    onChange={(e) => setRoleForm({ position: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-secondary" onClick={() => setShowRoleModal(false)} disabled={submitting}>
                                Cancel
                            </button>
                            <button type="submit" className="btn-primary" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
