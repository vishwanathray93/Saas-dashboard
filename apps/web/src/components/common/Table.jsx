export default function Table({
    headers,
    children
}) {
    return (
        <div className="tbl-wrap">

            <table className="tbl">

                <thead>

                    <tr>

                        {headers.map((h) => (

                            <th
                                key={h.label}
                                className={h.align || ""}
                            >
                                {h.label}
                            </th>

                        ))}

                    </tr>

                </thead>

                <tbody>

                    {children}

                </tbody>

            </table>

        </div>
    );
}