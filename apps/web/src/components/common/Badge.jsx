export default function Badge({
    children,
    className = "",
    dot = false
}) {
    return (
        <span className={`badge ${className}`}>
            {dot && <span className="d" />}
            {children}
        </span>
    );
}