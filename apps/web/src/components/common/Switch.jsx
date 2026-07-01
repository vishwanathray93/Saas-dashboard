export default function Switch({
    checked,
    onChange,
    className = "",
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={`tog ${checked ? "on" : ""} ${className}`}
        />
    );
}