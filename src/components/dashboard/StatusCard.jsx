
export default function StatusCard(props) {
    return (
        <div className="status-card">
            <div className="status-icon-container" style={{ backgroundColor: props.color }}>
                {props.iconSvg}
            </div>
            <div className="status-card-content">
                <p className="status-value">{props.value}</p>
                <p className="status-label">{props.name}</p>
            </div>
            <hr />
            <p className="compare-value">vs last month : {props.compare}</p>
        </div>
    )
}