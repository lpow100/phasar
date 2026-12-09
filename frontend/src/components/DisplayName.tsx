import { useEffect, useState } from "react";
import { getHttpUrl } from "../env_ip";

type Name = { text: string; role?: number };

async function getName(kind: "user" | "group", id: number): Promise<Name> {
    if (id === 0) return { text: "Anonymous" };
    if (!id) return { text: "" };

    try {
        const endpoint = kind === "user" ? "get-user-info" : "get-group-name";
        const response = await fetch(getHttpUrl(`${endpoint}/${id}`));
        if (!response.ok) {
            console.error("Server error:", await response.text());
            return { text: "Error!" };
        }

        const json = await response.json();
        const text = kind === "user" ? json.data?.username : json.groupname?.name;
        return {
            text: typeof text === "string" && text ? text : "Invalid User!",
            role: kind === "user" ? json.data?.role : undefined,
        };
    } catch (error) {
        console.error("Network failed:", error);
        return { text: "Connection Error" };
    }
}

const roleColors: Partial<Record<number, string>> = {
    1: "var(--mocha-mauve)",
    3: "var(--mocha-yellow)",
};

export default function DisplayName({
    kind, id, colorByRole = true,
}: {
    kind: "user" | "group";
    id: number | undefined;
    colorByRole?: boolean;
}) {
    const [name, setName] = useState<Name>({ text: "..." });

    useEffect(() => {
        if (id === undefined) return;
        let active = true;
        getName(kind, id).then(result => {
            if (active) setName(result);
        });
        return () => { active = false; };
    }, [kind, id]);

    const color = colorByRole
        ? roleColors[name.role ?? 0] ?? "var(--mocha-text)"
        : undefined;
    return <span style={color ? { color } : undefined}>{name.text}</span>;
}
