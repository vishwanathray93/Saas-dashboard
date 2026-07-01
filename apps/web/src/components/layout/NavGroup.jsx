export default function NavGroup({
    title,
    children
}) {
    return (
        <div className="nav-group">

            <div className="nav-label">
                {title}
            </div>

            {children}

        </div>
    );
}
