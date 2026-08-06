import React from 'react';

export default function Inventory() {
    return (
        <div>
            <h1>Asset Inventory</h1>
            <p className="subtitle">Search, filter, and track all company assets.</p>

            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
                <h3>Asset List Placeholder</h3>
                <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
                    Here we will implement the list/grid views of assets with full searching, filtering, and sorting functionality!
                </p>
            </div>
        </div>
    );
}
