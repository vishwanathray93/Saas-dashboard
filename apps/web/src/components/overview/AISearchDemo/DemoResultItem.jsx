export default function DemoResultItem({

    item

}) {

    return (

        <div className="pv-row">

            <div className="pv-img">

                {item.image ? (

                    <img

                        src={item.image}

                        alt={item.title}

                    />

                ) : (

                    item.icon

                )}

            </div>

            <div style={{ flex: 1 }}>

                <div className="pv-t">

                    {item.title}

                </div>

                <div className="pv-p">

                    {item.subtitle}

                </div>

            </div>

            <div

                className="mono pv-price"

                style={{

                    fontWeight: 600,

                    fontSize: 12.5

                }}

            >

                {item.price}

            </div>

        </div>

    );

}