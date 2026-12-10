import postJson from "../postJson";
import DisplayName from "../components/DisplayName";
import useScrollToBottom from "../hooks/useScrollToBottom";
import { useEffect, useState } from "react";
import { getCookieValue } from "../../../cookie-funcs";
import { NavLink } from "react-router-dom";
import getSessionJson from "../getSessionJson";

interface Group {
    group_id: number;
}

function Cluster() {
    const [groups, setGroups] = useState<Group[]>([]);
    const [friendUsername, setFriendUsername] = useState('');
    const [status, setStatus] = useState('');

    const handleInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') createCluster();
    };

    const createCluster = async () => {
        const response = await postJson("new-cluster", { username:friendUsername, session_id:getCookieValue("RigelSessionID") });

        const json = await response.json();
        if (response.ok) {
            setStatus(json.message);
        } else {
            setStatus(json.error);
        }
    }

    const groupsEndRef = useScrollToBottom(groups);

    useEffect(() => {
        getSessionJson<{ groups: Group[] }>("get-user-groups").then(data => setGroups(data.groups));
    }, []);

    return (
        <>
        <h1>Clusters</h1>
        Clusters are our version of DMs
        <h2>Create New Cluster</h2>
        <input
                type="text"
                value={friendUsername}
                onChange={(e) => setFriendUsername(e.target.value)}
                onKeyUp={handleInputKeyPress}
                placeholder="Create a cluster"
            />
        <button onClick={createCluster}>New Cluster</button>
        {status}
        <h2>Your Clusters</h2>
        <div className="messages scrollable">
            {groups
            .filter(group => group !== undefined) // skip invalid messages
            .map(group => (
                <p key={group.group_id}>
                    <NavLink to={`/chat-clusters?group-id=${group.group_id}`}><strong><DisplayName kind="group" id={group.group_id} /></strong> </NavLink>
                </p>
            ))}
            <div ref={groupsEndRef}/>
        </div>
        </>
    )
}

export default Cluster