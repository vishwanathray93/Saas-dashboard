import DemoHeader from "./DemoHeader";
import DemoSearchBar from "./DemoSearchBar";
import DemoResults from "./DemoResults";
import useTypingAnimation from "./useTypingAnimation";

export default function AISearchDemo({

    data

}) {

    const {

        query,

        caret

    } = useTypingAnimation(

        data.query

    );

    return (

        <div className="card demo-wrap">

            <div className="demo-glow" />

            <DemoHeader
                domain={data.domain}
            />

            <div className="demo-stage">

                <DemoSearchBar

                    query={query}

                    caret={caret}

                />

                <DemoResults

                    items={data.results}

                />

            </div>

        </div>

    );

}