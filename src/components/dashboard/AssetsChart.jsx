import { PieChart, Pie, ResponsiveContainer } from 'recharts';
import './AssetsChart.css';

export default function AssetsChart(props) {
    const { assets } = props;

    // 1. Calculate status counts dynamically from context
    const counts = assets.reduce(
        (acc, asset) => {
            const status = asset.status?.toLowerCase();
            if (status === 'assigned') acc.assigned += 1;
            else if (status === 'available') acc.available += 1;
            else if (status === 'maintenance') acc.maintenance += 1;
            else if (status === 'retired') acc.retired += 1;
            return acc;
        },
        { assigned: 0, available: 0, maintenance: 0, retired: 0 }
    );

    const totalAssets = assets.length;

    // 2. Prepare data for Recharts (matching the colors in the image)
    const chartData = [
        { name: 'Assigned', value: counts.assigned, fill: '#004791' },     // Dark Blue
        { name: 'Available', value: counts.available, fill: '#9bbef9' },   // Light Blue
        { name: 'Maintenance', value: counts.maintenance, fill: '#b91c1c' },// Red
        { name: 'Retired', value: counts.retired, fill: '#52525b' },       // Grey
    ];

    return (
        <div className="assets-chart-card">
            {/* Header */}
            <div className="assets-chart-header">
                <h3 className="assets-chart-title">Asset Status</h3>
                <a href="#view-all" className="assets-chart-link">View All</a>
            </div>

            {/* Donut Chart with Center Text */}
            <div className="assets-chart-wrapper">
                <ResponsiveContainer width="100%" height={220} >
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={65 /* Makes it a donut instead of a solid pie */}
                            outerRadius={85}
                            paddingAngle={0}
                            dataKey="value"
                        />
                    </PieChart>

                </ResponsiveContainer>

                {/* Center Label (2,450 / Total) */}
                <div className="assets-chart-center-text-container">
                    <span className="assets-chart-total-number">{totalAssets.toLocaleString()}</span>
                    <span className="assets-chart-total-label">Total</span>
                </div>
            </div>

            {/* Legend Grid (2x2 Grid) */}
            <div className="assets-chart-legend-grid">
                {chartData.map((item) => (
                    <div key={item.name} className="assets-chart-legend-item">
                        <span className="assets-chart-dot" style={{ backgroundColor: item.fill }} />
                        <div>
                            <div className="assets-chart-legend-name">{item.name}</div>
                            <div className="assets-chart-legend-value">{item.value.toLocaleString()}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
