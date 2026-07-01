import BellIcon from "../icons/BellIcon";

export default function NotificationButton({

    hasNotification = true,

    onClick

}) {

    return (

        <button

            className="icon-btn"

            onClick={onClick}

            aria-label="Notifications"

        >

            {hasNotification && (

                <span className="ndot" />

            )}

            <BellIcon />

        </button>

    );

}