import { useState, useEffect, useRef } from 'react';
import './DashboardHeader.css';

export default function DashboardHeader({ onAction }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleItemClick = (action) => {
        setIsOpen(false);
        if (onAction) {
            onAction(action);
        }
    };

    return (
        <div className="header-container">
            <div className="input-search">
                <img src="../src/assets/icons/searchIcon.png" alt="search" className='dashboard-header-icon search-icon' />
                <input type="text" className="search-input" placeholder="Search..." />
            </div>

            <div className="create-new-container" ref={dropdownRef}>
                <button
                    className="create-new-button"
                    onClick={() => setIsOpen(!isOpen)}
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                    Create New
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }}>
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </button>

                {isOpen && (
                    <div className="create-new-menu">
                        <button className="create-new-item" onClick={() => handleItemClick('asset')}>
                            <span>📦</span> New Asset
                        </button>
                        <button className="create-new-item" onClick={() => handleItemClick('assignment')}>
                            <span>🤝</span> New Assignment
                        </button>
                        <button className="create-new-item" onClick={() => handleItemClick('maintenance')}>
                            <span>🔧</span> Request Maintenance
                        </button>
                        <button className="create-new-item" onClick={() => handleItemClick('user')}>
                            <span>👤</span> Add New User
                        </button>
                        <button className="create-new-item" onClick={() => handleItemClick('department')}>
                            <span>🏢</span> New Department
                        </button>
                        <button className="create-new-item" onClick={() => handleItemClick('role')}>
                            <span>🛡️</span> New Security Role
                        </button>
                    </div>
                )}
            </div>

            {/* <img src="../src/assets/icons/notification.png" alt="notifications" className='dashboard-header-icon' />
            <img src="../src/assets/icons/night-mode.png" alt="night-mode" className='dashboard-header-icon' />
            <img src="../src/assets/icons/user.png" alt="user" className='dashboard-header-icon' /> */}
        </div>
    );
}