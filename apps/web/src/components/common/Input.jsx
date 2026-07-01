export default function Input({

    label,

    hint,

    className = "inp",

    ...props

}) {

    return (

        <div className="field">

            {label && (

                <label>

                    {label}

                    {hint && (

                        <span className="hint">

                            {hint}

                        </span>

                    )}

                </label>

            )}

            <input

                className={className}

                {...props}

            />

        </div>

    );

}