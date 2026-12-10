import { getCookieValue } from "../../cookie-funcs";
import { getHttpUrl } from "./env_ip";

export default async function getSessionJson<T>(endpoint: string): Promise<T> {
    const response = await fetch(getHttpUrl(endpoint), {
        headers: {
            "Content-Type": "application/json",
            session_id: `Bearer ${getCookieValue("RigelSessionID")}`,
        },
    });
    return response.json();
}
