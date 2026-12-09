import type { ChangeEventHandler } from "react";

export default function CredentialFields({
    username, password, onChange,
}: {
    username: string;
    password: string;
    onChange: ChangeEventHandler<HTMLInputElement>;
}) {
    return (
        <>
            <label>
                Username:<br/>
                <input type="text" name="username" value={username} onChange={onChange} />
            </label><br/>
            <label>
                Password:<br/>
                <input type="password" name="password" value={password} onChange={onChange} />
            </label><br/>
        </>
    );
}
