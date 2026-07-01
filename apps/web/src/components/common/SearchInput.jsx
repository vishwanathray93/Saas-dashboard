import SearchIcon from "../icons/SearchIcon";

export default function SearchInput({
    value,
    onChange,
    placeholder = "Search..."
}) {
    return (
        <div className="search-inp">

            <SearchIcon />

            <input
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
            />

        </div>
    );
}