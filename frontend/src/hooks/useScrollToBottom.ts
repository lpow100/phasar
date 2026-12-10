import { useEffect, useRef } from "react";

export default function useScrollToBottom(content?: unknown) {
    const endRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [content]);
    return endRef;
}
