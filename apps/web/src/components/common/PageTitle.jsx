export default function PageTitle({

    title,

    subtitle,

    actions

}) {

    return (

        <div className="section-head">

            <div>

                <h2>

                    {title}

                </h2>

                {subtitle && (

                    <div className="sub">

                        {subtitle}

                    </div>

                )}

            </div>

            {actions}

        </div>

    );

}