import KPIGrid from "./KPIGrid";
import AISearchDemo from "./AISearchDemo";
import SearchVolumeChart from "./SearchVolumeChart";
import TopSearches from "./TopSearches";
import ZeroResults from "./ZeroResults";

export default function OverviewPage({ dashboard }) {
    return (
        <section
            className="view is-active"
            id="view-overview"
        >
            <KPIGrid dashboard={dashboard} />

            <div
                className="grid col-2"
                style={{
                    gridTemplateColumns: "1.05fr 1fr",
                    marginTop: 16
                }}
            >
                <AISearchDemo
                    data={dashboard.demo}
                />

                <SearchVolumeChart
                    data={dashboard.volume}
                />
            </div>

            <div
                className="grid col-2"
                style={{
                    gridTemplateColumns: "1fr 1fr",
                    marginTop: 16
                }}
            >
                <TopSearches
                    items={dashboard.topSearches}
                />

                <ZeroResults
                    items={dashboard.zeroResults}
                />
            </div>
        </section>
    );
}