import { NavLink } from 'react-router-dom';
import DashboardIcon from '../assets/icons/dashboard.png';
import InventoryIcon from '../assets/icons/inventory.png';

export default function Layout({ children }) {
    return (
        <div className="app-container">
            {/* Sidebar Navigation */}
            <aside className="sidebar">
                <div className="sidebar-logo">
                    {/* A modern geometric SVG cube logo */}
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#03468d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                        <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                    <div className="sams-title">
                        <span>SAMS <strong>Portal</strong></span>
                        <span className="sams-subtitle">Asset Intelligence</span>
                    </div>
                </div>

                <nav>
                    <ul className="nav-list">
                        <li>
                            {/* end ensures this is active only on exact matching "/" path */}
                            <NavLink
                                to="/"
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                end
                            >
                                <img src={DashboardIcon} className="nav-icon" />
                                Dashboard
                            </NavLink>
                        </li>
                        <li>
                            <NavLink
                                to="/inventory"
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            >
                                <img src={InventoryIcon} className="nav-icon" />
                                Inventory
                            </NavLink>
                        </li>
                    </ul>
                </nav>
            </aside>

            {/* Main Content Area */}
            <main className="main-content animate-fade-in">
                {children} {/* <-- This renders the active page! */}
            </main>
        </div>
    );
}
