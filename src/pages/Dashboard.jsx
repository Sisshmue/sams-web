import React from 'react';
import DashboardHeader from '../components/DashboardHeader';

export default function Dashboard() {
    return (
        <div>

            <DashboardHeader />
            <p className="subtitle">Overview of company assets and operations.</p>

            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
                <h3>Welcome to SAMS Portal</h3>
                <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
                    This is the dashboard page. Soon we will display asset metrics and interactive charts here!
                </p>
            </div>
        </div>
    );
}
