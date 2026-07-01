import KPICard from "./KPICard";

export default function RevenueCard({

    data

}) {

    return (

        <KPICard

            feature

            title="Revenue from search"

            value={data.value}

            delta={data.delta}

            subtitle="this month"

            icon="revenue"

            sparkId="sp-rev"

        />

    );

}