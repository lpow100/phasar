import DisplayName from "../components/DisplayName";
import ProfilePicture from "../components/ProfilePicture";
import type { FC } from 'react';
import { getHttpUrl } from '../env_ip';

export interface Message {
    id: number;
    message: string;
    created_at: string; // we’ll format this later
    user_id: number;
}

interface MessageDisplayProps {
  message: Message;
}

const MessageDisplay: FC<MessageDisplayProps> = ({ message }) => {
    return (
        <div id={message.id.toString()}>
            <ProfilePicture src={getHttpUrl(`user-pfp/${message.user_id}`)} className="mini-pfp" />
            <strong><DisplayName kind="user" id={message.user_id} colorByRole /></strong>
            <small> [{new Date(message.created_at).toLocaleTimeString()}]</small>: {message.message}
        </div>
    );
};

export default MessageDisplay;
