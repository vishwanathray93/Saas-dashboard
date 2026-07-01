export default function SidebarFooter() {

    return (

        <div className="sb-foot">

            <div className="avatar">

                ML

            </div>

            <div
                style={{
                    flex: 1,
                    minWidth: 0
                }}
            >

                <div className="who">

                    Maya Lindqvist

                </div>

                <div
                    className="role"
                    id="sbPlan"
                >

                    Owner · Premium plan

                </div>

            </div>

            <button

                className="icon-btn"

                style={{
                    width: 30,
                    height: 30
                }}

                title="Sign out"

                aria-label="Sign out"

            >

                <svg
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                >

                    <path d="M14 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2M9 12h11m0 0-3-3m3 3-3 3"/>

                </svg>

            </button>

        </div>

    );

}