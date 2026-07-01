export default function StatCard({

    title,

    value,

    footer,

    icon,

    feature = false,

    children

}) {

    return (

        <div
            className={`card card-pad kpi ${feature ? "feature" : ""}`}
        >

            <div className="lbl">

                {icon}

                {title}

            </div>

            <div className="val mono">

                {value}

            </div>

            <div className="foot">

                {footer}

            </div>

            {children}

        </div>

    );

}