import { useEffect, useRef, useState } from 'react';
import { getCookieValue, setCookieValue } from '../../../cookie-funcs.ts';
import './ChatHome.css';
import MessageDisplay from './MessageDisplay.tsx';
import { getWsUrl } from '../env_ip.tsx';
import { getHttpUrl } from '../env_ip';

interface Message {
    id: number;
    message: string;
    created_at: string; // we’ll format this later
    user_id: number;
}

const ChatHome: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [ws, setWs] = useState<WebSocket | null>(null);

    useEffect(() => {
        let socket: WebSocket | undefined;
        // Strict Mode can clean up this effect before the first handshake starts.
        const connectTimer = window.setTimeout(() => {
            const websocket = new WebSocket(getWsUrl());
            socket = websocket;
            setWs(websocket);

            websocket.onopen = () => console.log('Connected to WebSocket server');

            websocket.onmessage = (event: MessageEvent) => {
                const data = JSON.parse(event.data);

                if (data.type === 'history' && Array.isArray(data.messages)) {
                    setMessages(data.messages); // just set once instead of forEach
                } else if (data.type === 'message') {
                    setMessages(prev => [...prev, data.message]); // append live message
                } else {
                    console.warn('Unknown message type or invalid format:', data);
                }
            };

            websocket.onclose = ({ code, reason, wasClean }) => {
                console.log('Chat WebSocket closed', { code, reason, wasClean });
            };
            websocket.onerror = (err) => console.error('WebSocket error:', err);
        }, 0);

        return () => {
            window.clearTimeout(connectTimer);
            if (socket) {
                socket.onopen = null;
                socket.onmessage = null;
                socket.onclose = null;
                socket.onerror = null;
                socket.close();
            }
        };
    }, []);

    async function getAnonymousUser(): Promise<string> {
        try {
            const response = await fetch(getHttpUrl(`get-anon-user`), {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                },
            });
    
            if (!response.ok) {
                console.error("Server error:", await response.text());
                return "error";
            }
    
            const json = await response.json();
            return json.session_id;
        } catch (err) {
            console.error("Network failed:", err);
            return "error";
        }
    }

    const sendMessage = async () => {
        if (ws && ws.readyState === WebSocket.OPEN && input.trim() !== '') {
            const cookies_session_id = getCookieValue('RigelSessionID');
            let session_id = cookies_session_id;
            if (cookies_session_id === "") {
                const user_id = await getAnonymousUser();
                console.log(user_id);
                if (user_id === "error") return;
                setCookieValue('RigelSessionID', user_id, 0.5);
                session_id = user_id;
            }
            ws.send(JSON.stringify({ type:"star", message: {text: input}, session_id }));
            setInput('');
        }
    };

    const handleInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') sendMessage();
    };

    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <div className="star">
            <h2>The Star</h2>
            <div className="messages scrollable">
                {messages
                .filter(msg => msg.id !== undefined) // skip invalid messages
                .map(msg => (
                    <MessageDisplay message={msg}/>
                ))}
                <div ref={messagesEndRef}/>
                </div>
            <br/>
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key == "Enter") sendMessage();
                }}
                onKeyUp={handleInputKeyPress}
                placeholder="Type a message"
            />
            <button onClick={sendMessage}>Send</button>
        </div>
    );
};

export default ChatHome;