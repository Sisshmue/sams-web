import './DashboardHeader.css';

export default function DashboardHeader() {
    return (
        <div className="header-container">
            <div className="input-search">
                <img src="../src/assets/icons/searchIcon.png" alt="search" className='dashboard-header-icon search-icon' />
                <input type="text" className="search-input" placeholder="Search..." />
            </div>
            <button className="create-new-button">Create New</button>
            <img src="../src/assets/icons/notification.png" alt="notifications" className='dashboard-header-icon' />
            <img src="../src/assets/icons/night-mode.png" alt="night-mode" className='dashboard-header-icon' />
            <img src="../src/assets/icons/user.png" alt="user" className='dashboard-header-icon' />
        </div>
    )
}