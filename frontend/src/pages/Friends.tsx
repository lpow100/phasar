import postJson from "../postJson";
import DisplayName from "../components/DisplayName";
import useScrollToBottom from "../hooks/useScrollToBottom";
import { useEffect, useState } from "react";
import { getCookieValue, getUser } from "../../../cookie-funcs";
import getSessionJson from "../getSessionJson";

interface Friend {
    id: number;
    user_1: number;
    user_2: number;
    created_at: string; // we’ll format this later
    status: number;
}

function FriendName({ userId1, userId2 }: { userId1: number; userId2: number }) {
    const [friendId, setFriendId] = useState<number>();

    useEffect(() => {
        let active = true;
        getUser().then(userId => {
            if (active && userId) setFriendId(userId === userId1 ? userId2 : userId1);
        });
        return () => { active = false; };
    }, [userId1, userId2]);

    return <DisplayName kind="user" id={friendId} />;
}

function Friends() {
    const [friends, setFriends] = useState<Friend[]>([]);
    const [friendUsername, setFriendUsername] = useState('');
    const [status, setStatus] = useState('');

    const handleInputChange = (event: React.KeyboardEvent<HTMLInputElement>) => {
        setFriendUsername(event.currentTarget.value);
    }

    const addFriend = async () => {
        const response = await postJson("add-friend", { username:friendUsername.toLowerCase(), session_id:getCookieValue("RigelSessionID") });

        const json = await response.json();
        if (response.ok) {
            setStatus(json.message);
        } else {
            setStatus(json.error);
        }
    }

    useEffect(() => {
        getSessionJson<{ friendships: Friend[] }>("get-user-friends").then(data => setFriends(data.friendships));
    }, []);

    const friendsEndRef = useScrollToBottom();

    return (
        <>
            <h1>Friends</h1>
            <h2>Add a friend</h2>
            <input type="text" placeholder="Enter your friend's username" onKeyUp={handleInputChange}/><br />
            <button onClick={addFriend}> + Add Friend</button><br />
            {status}
            <h2>Your Friends</h2>
            <div className="messages scrollable">
                {friends
                .filter(friend => friend.id !== undefined)
                .map(friend => (
                    <p key={friend.id}>
                        <strong><FriendName userId1={friend.user_1} userId2={friend.user_2} /></strong> {friend.status}
                    </p>
                ))}
                <div ref={friendsEndRef}/>
            </div>
        </>
    )
}

export default Friends