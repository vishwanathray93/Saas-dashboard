export default function Card({

    children,

    padded = false,

    className = ""

}) {

    return (

        <div

            className={`card ${padded ? "card-pad" : ""} ${className}`}

        >

            {children}

        </div>

    );

}