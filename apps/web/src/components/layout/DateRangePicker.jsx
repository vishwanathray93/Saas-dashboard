import CalendarIcon from "../icons/CalendarIcon";

export default function DateRangePicker({

    value = "Last 30 days",

    onClick

}) {

    return (

        <button

            className="daterange"

            onClick={onClick}

        >

            <CalendarIcon />

            {value}

        </button>

    );

}