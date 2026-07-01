export default function Select({
    value,
    onChange,
    children,
    className = "inp",
    ...props
}) {
    return (
        <select
            className={className}
            value={value}
            onChange={onChange}
            {...props}
        >
            {children}
        </select>
    );
}