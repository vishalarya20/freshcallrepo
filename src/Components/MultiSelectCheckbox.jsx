import { useState, useRef, useEffect } from "react";

export default function MultiSelectCheckbox({ options, selected, setSelected }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    const toggleValue = (val) => {
        if (selected.includes(val)) {
            setSelected(selected.filter((x) => x !== val));
        } else {
            setSelected([...selected, val]);
        }
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
        <div className="relative w-full" ref={ref}>
            {/* Input View */}
            <div
                className="border rounded p-2 bg-white cursor-pointer"
                onClick={() => setOpen(!open)}
            >
                {selected.length ? selected.join(", ") : "Select Extensions"}
            </div>

            {/* Dropdown */}
            {open && (
                <div className="absolute w-full mt-1 border bg-white rounded shadow max-h-48 overflow-y-auto z-20">
                    {options.map((item) => (
                        <label
                            key={item.extension}
                            className="flex items-center gap-2 p-2 cursor-pointer hover:bg-gray-100"
                        >
                            <input
                                type="checkbox"
                                checked={selected.includes(item.extension)}
                                onChange={() => toggleValue(item.extension)}
                            />
                            {item.extension}
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}
