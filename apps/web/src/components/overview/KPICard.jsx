import Card from "../common/Card";

export default function KPICard({

    title,

    value,

    delta,

    subtitle,

    icon,

    sparkId,

    feature = false

}) {

    return (

        <Card
            padded
            className={`kpi ${feature ? "feature" : ""}`}
        >

            <div className="lbl">

                <span className="ic">

                    {icon}

                </span>

                {title}

            </div>

            <div className="val mono">

                {value}

            </div>

            <div className="foot">

                <span className="delta up">

                    {delta}

                </span>

                <span className="dim">

                    {subtitle}

                </span>

            </div>

            <svg
                className="spark"
                id={sparkId}
                viewBox="0 0 88 34"
                preserveAspectRatio="none"
            />

        </Card>

    );

}