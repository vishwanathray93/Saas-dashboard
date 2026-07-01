export default function Button({

    children,

    variant = "",

    size = "",

    onClick,

    type = "button",

    ...props

}) {

    return (

        <button

            type={type}

            onClick={onClick}

            className={`btn ${variant} ${size}`}

            {...props}

        >

            {children}

        </button>

    );

}