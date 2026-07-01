import RevenueCard from "./RevenueCard";
import KPICard from "./KPICard";

export default function KPIGrid({ dashboard }) {

    return (

        <div className="kpis">

            <RevenueCard
                data={dashboard.revenue}
            />

            <KPICard
                title="Searches"
                value={dashboard.searches.value}
                delta={dashboard.searches.delta}
                subtitle="vs last month"
                icon="search"
                sparkId="sp-s"
            />

            <KPICard
                title="Click-through rate"
                value={dashboard.ctr.value}
                delta={dashboard.ctr.delta}
                subtitle="searches → clicks"
                icon="ctr"
                sparkId="sp-ctr"
            />

            <KPICard
                title="Conversion rate"
                value={dashboard.conversion.value}
                delta={dashboard.conversion.delta}
                subtitle="search → order"
                icon="conversion"
                sparkId="sp-cv"
            />

        </div>

    );

}