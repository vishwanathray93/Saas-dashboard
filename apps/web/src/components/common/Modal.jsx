export default function Modal({

    open,

    title,

    subtitle,

    children,

    onClose,

    footer

}) {

    if (!open) return null;

    return (
        <>
            <div
                className="overlay"
                onClick={onClose}
            />

            <div
                className="modal"
            >

                <div className="modal-head">

                    <div>

                        <h3>

                            {title}

                        </h3>

                        <div className="ms">

                            {subtitle}

                        </div>

                    </div>

                    <button

                        className="icon-btn"

                        onClick={onClose}

                    >

                        ✕

                    </button>

                </div>

                <div className="modal-body">

                    {children}

                </div>

                <div className="modal-foot">

                    {footer}

                </div>

            </div>
        </>
    );

}