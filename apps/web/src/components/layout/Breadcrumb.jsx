export default function Breadcrumb({

    title,

    crumb

}) {

    return (

        <div>

            <div

                className="page-title"

                id="pageTitle"

            >

                {title}

            </div>

            <div

                className="page-crumb"

                id="pageCrumb"

            >

                {crumb}

            </div>

        </div>

    );

}