import React, { useEffect, useState } from 'react';
import { getHttpUrl } from '../env_ip';

const getUsersName = async (id: number): Promise<string> => {
    if (id === 0) return "Anonymous";
    if (!id) return "";

    try {
        const response = await fetch(getHttpUrl(`get-user-info/${id}`), {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                // Don't forget your session token here eventually!
            },
        });

        if (!response.ok) {
            console.error("Server error:", await response.text());
            return "Error!";
        }

        const json = await response.json();
        
        // Check your nesting! 
        // Based on your previous backend code: { user: { username: "..." } }
        return json.data.username || "Invalid User!";

    } catch (err) {
        console.error("Network failed:", err);
        return "Connection Error";
    }
}

const getUsersNameColor = async (id: number): Promise<{ color: string }> => {
    const admin = '#f9e2af';
    const user = '#cba6f7';

    if (id === 0) return {color: "#cdd6f4"};
    if (!id) return {color: "#cdd6f4"};

    try {
        const response = await fetch(getHttpUrl(`get-user-info/${id}`), {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                // Don't forget your session token here eventually!
            },
        });

        if (!response.ok) {
            console.error("Server error:", await response.text());
            return {color: "#cdd6f4"};
        }

        const json = await response.json();
        
        // Check your nesting! 
        // Based on your previous backend code: { user: { username: "..." } }
        if (json.data.role === null) return {color: "#cdd6f4"};
        if (json.data.role === 1) return {color: user};
        if (json.data.role === 3) return {color: admin};
        return {color: "#cdd6f4"};

    } catch (err) {
        console.error("Network failed:", err);
        return {color: "#cdd6f4"};
    }
}

const UserName = ({ userId }: { userId: number }) => {
    const [name, setName] = useState("...");
    const [nameColor, setNameColor] = useState({color: "#cdd6f4"});

    useEffect(() => {
        getUsersName(userId).then(setName);
    }, [userId]);

    useEffect(() => {
        getUsersNameColor(userId).then(setNameColor);
    }, [userId]);

    return <span style={nameColor}>{name}</span>;
};

interface Message {
    id: number;
    message: string;
    created_at: string; // we’ll format this later
    user_id: number;
}

interface MessageDisplayProps {
  message: Message;
}

const MessageDisplay: React.FC<MessageDisplayProps> = ({ message }) => {
    return (
        <div id={message.id.toString()}>
            <img 
                src={getHttpUrl(`user-pfp/${message.user_id}`)} 
                alt="Profile" 
                className="mini-pfp" 
                onError={(e) => {
                    // Fallback if the specific user image is missing in public folder
                    e.currentTarget.src = "/user_images/profile_pictures/defaultPfp.jpg";
                }}
            />
            <strong><UserName userId={message.user_id} /></strong> 
            <small> [{new Date(message.created_at).toLocaleTimeString()}]</small>: {message.message}
        </div>
    );
};

export default MessageDisplay;
