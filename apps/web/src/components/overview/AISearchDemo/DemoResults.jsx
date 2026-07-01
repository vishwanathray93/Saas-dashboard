import DemoResultItem from "./DemoResultItem";

export default function DemoResults({

    items

}) {

    return (

        <div className="demo-results">

            {items.map((item) => (

                <DemoResultItem

                    key={item.id}

                    item={item}

                />

            ))}

        </div>

    );

}