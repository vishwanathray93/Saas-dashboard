export default function NavItem({

    active = false,

    view,

    title,

    crumb,

    children,

    badge,

    icon

}) {

    return (

        <button

            className={`nav-item ${active ? 'is-active' : ''}`}

            data-view={view}

            data-title={title}

            data-crumb={crumb}

        >

            {icon}

            {children}

            {badge && (

                <span
                    className="count"
                    data-count={badge}
                >
                    0
                </span>

            )}
            

        </button>

    );

}