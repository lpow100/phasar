import CredentialFields from "../components/CredentialFields";
import postJson from "../postJson";
import React, { useState } from 'react';
import { setCookieValue } from '../../../cookie-funcs.ts';

function Register() {
    // 1. Create state to hold form data
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });

    const [status, setStatus] = useState("");

    // 2. Update state when user types
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            const response = await postJson("login", formData);

            if (response.ok) {
                const data = await response.json();
                setStatus(data.message);
                setCookieValue("RigelSessionID",data.session_id,60);
            } else {
                const data = await response.json();
                setStatus(data.error);
            }
        } catch (error) {
            console.error('Error connecting to backend:', error);
        }
    }

    return (
        <>
            <h1>Register</h1>
            <form onSubmit={handleSubmit}>
                <CredentialFields
                    username={formData.username}
                    password={formData.password}
                    onChange={handleChange}
                />
                <input type="submit" value="Submit" />
            </form>
            <p>{status}</p>
        </>
    )
}

export default Register;