import { getHttpUrl } from "./env_ip";

export default function postJson(endpoint: string, body: object) {
    return fetch(getHttpUrl(endpoint), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
}
