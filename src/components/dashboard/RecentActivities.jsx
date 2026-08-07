import './RecentActivities.css';

const mockActivities = [
    {
        id: 1,
        description: 'MacBook Pro 16" assigned to Jane Smith',
        date: 'Today, 02:15 PM',
        statusColor: '#004791' // Assigned (Dark Blue)
    },
    {
        id: 2,
        description: 'Dell 27" Monitor status changed to Maintenance',
        date: 'Today, 11:30 AM',
        statusColor: '#b91c1c' // Maintenance (Red)
    },
    {
        id: 3,
        description: 'New Asset: iPhone 15 Pro added to inventory',
        date: 'Yesterday, 04:45 PM',
        statusColor: '#10b981' // Available/Added (Green)
    },
    {
        id: 4,
        description: 'iPad Air 5th Gen status changed to Available',
        date: 'Yesterday, 09:15 AM',
        statusColor: '#9bbef9' // Available (Light Blue)
    },
    {
        id: 5,
        description: 'Logitech MX Master Mouse retired (Damaged)',
        date: 'Aug 5, 2026, 03:20 PM',
        statusColor: '#52525b' // Retired (Grey)
    }
];

export default function RecentActivities() {
    return (
        <div className="recent-activities-container">
            <div className="header-row">
                <span>Recent Activities</span>
                <svg className="icon" xmlns="http://www.w3.org/2000/svg" height="40px" viewBox="0 -960 960 960" width="40px" fill="#434343"><path d="M400-240v-66.67h160V-240H400ZM240-446.67v-66.66h480v66.66H240ZM120-653.33V-720h720v66.67H120Z" /></svg>
            </div>
            <div className="recent-activities">
                <ul className="activities-list">
                    {mockActivities.map((activity) => (
                        <li key={activity.id} className="activity-item">
                            <div className="activity-content">
                                <span className="activity-dot" style={{ backgroundColor: activity.statusColor }} />
                                <div className="activity-details">
                                    <span className="activity-desc">{activity.description}</span>
                                    <span className="activity-date">{activity.date}</span>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}