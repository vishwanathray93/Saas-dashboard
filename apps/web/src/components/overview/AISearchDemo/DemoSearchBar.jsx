import SearchIcon from "../../icons/SearchIcon";

export default function DemoSearchBar({

    query,

    caret

}) {

    return (

        <div className="demo-bar">

            <SearchIcon />

            <span className="demo-q">

                {query}

            </span>

            {caret && (

                <span className="demo-caret" />

            )}

        </div>

    );

}