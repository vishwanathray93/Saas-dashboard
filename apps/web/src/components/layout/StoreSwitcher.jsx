import ChevronDownIcon from "../icons/ChevronDownIcon";

export default function StoreSwitcher({

    currentStore,

    stores,

    onChange

}) {

    return (

        <div className="store-wrap">

            <button

                className="store-switch"

            >

                <span className="sdot">

                    {currentStore?.name?.charAt(0)}

                </span>

                <span>

                    {currentStore?.name}

                </span>

                <ChevronDownIcon />

            </button>

            <div

                className="store-menu"

            >

                {stores.map((store) => (

                    <button

                        key={store.id}

                        onClick={() => onChange(store)}

                    >

                        {store.name}

                    </button>

                ))}

            </div>

        </div>

    );

}