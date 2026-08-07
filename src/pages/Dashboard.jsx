import StatusCard from '../components/dashboard/StatusCard';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import '../components/dashboard/StatusCard.css';
import { useContext } from 'react';
import { AssetContext } from '../context/AssetContext';
import AssetsChart from '../components/dashboard/AssetsChart';
import RecentActivities from '../components/dashboard/RecentActivities';

export default function Dashboard() {
    const { assets, loading, error } = useContext(AssetContext);

    if (loading) {
        return (
            <div>
                <DashboardHeader />
                <p className="subtitle">Overview of company assets and operations.</p>
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    <h3>Fetching active assets...</h3>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <DashboardHeader />
                <p className="subtitle">Overview of company assets and operations.</p>
                <div style={{
                    padding: '1.5rem',
                    backgroundColor: '#fee2e2',
                    color: '#ef4444',
                    borderRadius: '12px',
                    border: '1px solid #fee2e2',
                    marginTop: '1.5rem'
                }}>
                    <strong>Database Connection Error:</strong> {error}
                </div>
            </div>
        );
    }

    const activeAssets = assets.filter(a => a.status !== 'RETIRED').length;
    const availableAssets = assets.filter(a => a.status === 'AVAILABLE').length;
    const assignedAssets = assets.filter(a => a.status === 'ASSIGNED').length;
    const maintenanceAssets = assets.filter(a => a.status === 'MAINTENANCE').length;

    // Note: Since we don't have request tables in context yet, we leave this static
    const openRequests = 5;

    return (
        <div>

            <DashboardHeader />
            <p className="subtitle">Overview of company assets and operations.</p>
            <div className='status-cards-container'>
                <StatusCard
                    name={'Active Assets'} value={activeAssets}
                    compare={activeAssets} color={'#e7ecef'}
                    iconSvg={<svg xmlns="http://www.w3.org/2000/svg" height="40px" viewBox="0 -960 960 960" width="40px" fill="#00488d"><path d="M446.67-163.67V-461l-260-150.33V-314l260 150.33Zm66.66 0 260-150.33v-298l-260 151v297.33ZM446.67-87 153.33-256q-15.66-9-24.5-24.33-8.83-15.34-8.83-33.34v-332.66q0-18 8.83-33.34 8.84-15.33 24.5-24.33l293.34-169q15.66-9 33.33-9 17.67 0 33.33 9l293.34 169q15.66 9 24.5 24.33 8.83 15.34 8.83 33.34v332.66q0 18-8.83 33.34-8.84 15.33-24.5 24.33L513.33-87q-15.66 9-33.33 9-17.67 0-33.33-9Zm196-526 93.66-54L480-815.33 386-761l256.67 148ZM480-518l95.33-55.67-257-148.33L223-667l257 149Z" /></svg>}
                />
                <StatusCard
                    name={'Available Assets'} value={availableAssets}
                    compare={availableAssets} color={'#e7ecef'}
                    iconSvg={<svg xmlns="http://www.w3.org/2000/svg" height="40px" viewBox="0 -960 960 960" width="40px" fill="#00488d"><path d="M422-297.33 704.67-580l-49.34-48.67L422-395.33l-118-118-48.67 48.66L422-297.33ZM480-80q-82.33 0-155.33-31.5-73-31.5-127.34-85.83Q143-251.67 111.5-324.67T80-480q0-83 31.5-156t85.83-127q54.34-54 127.34-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 82.33-31.5 155.33-31.5 73-85.5 127.34Q709-143 636-111.5T480-80Zm0-66.67q139.33 0 236.33-97.33t97-236q0-139.33-97-236.33t-236.33-97q-138.67 0-236 97-97.33 97-97.33 236.33 0 138.67 97.33 236 97.33 97.33 236 97.33ZM480-480Z" /></svg>}
                />
                <StatusCard
                    name={'Assigned Assets'} value={assignedAssets}
                    compare={assignedAssets} color={'#e7ecef'}
                    iconSvg={<svg xmlns="http://www.w3.org/2000/svg" height="40px" viewBox="0 -960 960 960" width="40px" fill="#00488d"><path d="M702-489.33 570-622l47-46.67 85 85 170-170L918.67-706 702-489.33Zm-451.67-35Q206.67-568 206.67-634t43.66-109.67Q294-787.33 360-787.33t109.67 43.66Q513.33-700 513.33-634t-43.66 109.67Q426-480.67 360-480.67t-109.67-43.66ZM40-160v-100q0-34.67 17.5-63.17T106.67-366q70.66-32.33 131-46.5Q298-426.67 360-426.67t122 14.17q60 14.17 130.67 46.5 31.66 15 49.5 43.17Q680-294.67 680-260v100H40Zm66.67-66.67h506.66V-260q0-14.33-7.83-27t-20.83-19q-65.34-31-116.34-42.5T360-360q-57.33 0-108.67 11.5Q200-337 134.67-306q-13 6.33-20.5 19t-7.5 27v33.33Zm315.16-345.5Q446.67-597 446.67-634t-24.84-61.83Q397-720.67 360-720.67t-61.83 24.84Q273.33-671 273.33-634t24.84 61.83Q323-547.33 360-547.33t61.83-24.84ZM360-293.33ZM360-634Z" /></svg>}
                />
                <StatusCard
                    name={'Under Maintenance'} value={maintenanceAssets}
                    compare={maintenanceAssets} color={"#f8e9e6"}
                    iconSvg={<svg xmlns="http://www.w3.org/2000/svg" height="40px" viewBox="0 -960 960 960" width="40px" fill="#9e3135"><path d="M698.67-129.33 446-384q-22 8-44.17 12.67-22.16 4.66-45.83 4.66-98.06 0-166.69-68.44-68.64-68.45-68.64-166.22 0-32.67 8.77-63.1Q138.21-694.85 154-722l145.33 145.33L384.67-658l-148-148q26.94-16.11 57.14-25.05Q324-840 356-840q99.44 0 169.06 69.61 69.61 69.61 69.61 169.06 0 23.66-4.67 45.83-4.67 22.17-12.67 44.17l254 252.66q11.34 11.31 11.34 27.32 0 16.02-11.34 27.35l-78.66 74.67Q741.54-118 725.77-118q-15.77 0-27.1-11.33ZM727-195.67l35.67-35.66-267.34-267.34Q512-519.33 520-547.17q8-27.83 8-54.16 0-70-49.83-119.5Q428.33-770.33 362-774l92.67 94q10 10 9.66 23.67-.33 13.66-10.33 23.66l-131.33 126q-10.19 9.34-23.76 9.34-13.58 0-22.91-9.34L186-596q5 70.33 54.28 116.5T356-433.33q25.33 0 52.67-8 27.33-8 48.33-24.34l270 270ZM474.67-485.33Z" /></svg>}
                />
                <StatusCard
                    name={'Open Request'} value={openRequests}
                    compare={openRequests} color={'#e7ecef'}
                    iconSvg={<svg xmlns="http://www.w3.org/2000/svg" height="40px" viewBox="0 -960 960 960" width="40px" fill="#00488d"><path d="M446.67-386.67V-760h66.66v373.33h-66.66Zm0 186.67v-66.67h66.66V-200h-66.66Z" /></svg>}
                />
            </div>
            <div className='assets-info'>
                <AssetsChart assets={assets} />
                <RecentActivities />
            </div>

        </div>
    );
}
