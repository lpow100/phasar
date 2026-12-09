import DisplayName from "../components/DisplayName";
import useScrollToBottom from "../hooks/useScrollToBottom";
import { useEffect, useRef, useState } from 'react';
import { getCookieValue } from '../../../cookie-funcs.ts';
import { useSearchParams } from 'react-router-dom';
import './ChatHome.css';
import MessageDisplay, { type Message } from './MessageDisplay.tsx';
import { getWsUrl } from '../env_ip.tsx';

const ClusterChat: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const socketRef = useRef<WebSocket | null>(null);
    const [searchParams] = useSearchParams();
    
    // Get the Group ID once from the URL
    const urlGroupId = parseInt(searchParams.get('group-id') || '0');

    useEffect(() => {
        if (!urlGroupId) {
            console.log("no group haha")
            return;
        }

        const websocket = new WebSocket(getWsUrl());
        socketRef.current = websocket;

        websocket.onopen = () => {
            console.log(`Connected to Cluster: ${urlGroupId}`);
            // Tell the backend immediately which group we are watching
            const session_id = getCookieValue('RigelSessionID');
            websocket.send(JSON.stringify({ 
                type: 'join_cluster', 
                message: urlGroupId, 
                session_id 
            }));
        };

        websocket.onmessage = (event: MessageEvent) => {
            const data = JSON.parse(event.data);
            if (data.type === 'cluster_history') {
                console.log(data.messages);
                setMessages(data.messages);
            } else if (data.type === 'message') {
                // Only add if it belongs to this group (extra safety)
                if (data.message.group_id === urlGroupId) {
                    setMessages(prev => [...prev, data.message]);
                }
            }
        };

        return () => {
            socketRef.current = null;
            websocket.close();
        };
    }, [urlGroupId]); // Re-run if the user switches groups in the UI

    const sendMessage = () => {
        const ws = socketRef.current;
        if (ws?.readyState === WebSocket.OPEN && input.trim() !== '' && urlGroupId !== 0) {
            const session_id = getCookieValue('RigelSessionID');
            
            // Explicitly route this to "clusters"
            ws.send(JSON.stringify({ 
                type: "clusters_send", 
                message: { 
                    urlGroupId: urlGroupId, 
                    text: input 
                }, 
                session_id 
            }));
            
            setInput('');
        }
    };

    const handleInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') sendMessage();
    };

    const messagesEndRef = useScrollToBottom(messages);

    return (
        <div className="cluster-chat">
            <div style={{margin:10}}>
                <h2><DisplayName kind="group" id={urlGroupId} /></h2>
                <button><strong>+</strong> Add</button>
            </div>
            <div className="messages scrollable">
                {messages.map(msg => (
                    <MessageDisplay message={msg} key={msg.id}/>
                ))}
                <div ref={messagesEndRef}/>
            </div>
            
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyUp={handleInputKeyPress}
                placeholder="Type a message"
            />
            <button onClick={sendMessage}>Send</button>
            {/* Input fields... */}<hr/>
            <small>If you don't see any messages reload</small>
        </div>
    );
};

export default ClusterChat;