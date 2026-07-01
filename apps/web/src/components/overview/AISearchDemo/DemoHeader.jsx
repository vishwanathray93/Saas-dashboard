export default function DemoHeader({

    domain

}) {

    return (

        <div className="demo-head">

            <div className="t">

                {/* Paste EXACT SVG from markup */}

                Your AI search, live

            </div>

            <span className="live">

                <span className="d" />

                {domain}

            </span>

        </div>

    );

}