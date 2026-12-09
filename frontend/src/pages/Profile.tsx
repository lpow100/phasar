import DisplayName from "../components/DisplayName";
import ProfilePicture, { defaultProfilePicture } from "../components/ProfilePicture";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import pencil from "../assets/edit_pencil.png";
import './Profile.css';
import { getCookieValue } from "../../../cookie-funcs";
import axios from 'axios';
import Friends from "./Friends";
import { getHttpUrl } from "../env_ip";

export default function Profile() {
    // Start with a leading slash for public folder access
    const [imagePath, setImagePath] = useState(defaultProfilePicture);
    const [searchParams] = useSearchParams();
    const [shouldShowPopup, setShowPopup] = useState(false);
    const [uploadPfpFile, setUploadPfpFile] = useState<File|null>(null);
    
    const urlUserId = parseInt(searchParams.get('user-id') || '0');

    useEffect(() => {
        setImagePath(getHttpUrl(`user-pfp/${urlUserId}`))
    }, [urlUserId]);

    const HandleChooseToEdit = () => {
        setShowPopup(true);
    }

    const HandleStopEdit = () => {
        setShowPopup(false);
    }

    const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>): void => {
        const files = e.target.files;
        if (!files) return;
        setUploadPfpFile(files.item(0));
    }

    const uploadFile = async () => {
        if (!uploadPfpFile) return alert("Please select a file first");

        const formData = new FormData();

        formData.append('image', uploadPfpFile);

        // 3. (Optional) Add extra text data
        formData.append('session_id', getCookieValue('RigelSessionID'));

        try {
        await axios.post(getHttpUrl('upload_pfp'), formData, {
            headers: {
            'Content-Type': 'multipart/form-data', // Usually handled automatically by Axios/Fetch
            },
        });
        alert("Upload successful!");
        } catch (err) {
        console.error("Upload failed", err);
        }
    }

    const PfpChangePopup = ({shouldShow}: {shouldShow: boolean}) => {
        if (shouldShow)
            return (
                <>
                    <div className="backdrop" aria-hidden="true" />
                    <div className="centered-element">
                        <div className="popup-header">
                            <strong>Edit Profile Picture</strong>
                            <strong className="close-button" onClick={HandleStopEdit}>X</strong>
                        </div>
                        <ProfilePicture src={imagePath} className="img-preview" />
                        <hr/>
                        <label>Choose new profile picture file</label>
                        <br/>
                        <input type='file' onChange={handleFileSelected}/>
                        <br/><br/>
                        <button onClick={uploadFile}>Set new profile picture</button>
                    </div>
                </>
            );
        else return <></>;
    }

    return (
        <div className="centered">
            <h1><DisplayName kind="user" id={urlUserId} /></h1>

            <div className="component-wrapper">
                {/* Layer 1: The Cropped Image */}
                <div className="circle-cropper">
                    <ProfilePicture src={imagePath} className="base-img" />
                </div>

                {/* Layer 2: The Gradient (aligned to the pencil) */}
                <div className="gradient-overlay"></div>

                {/* Layer 3: The Pencil Icon */}
                <img src={pencil} className="pencil-icon" alt="Edit" onClick={HandleChooseToEdit}/>
                
                {/* Layer 4: Centered Text (Optional based on your previous snippet) */}
                <PfpChangePopup shouldShow={shouldShowPopup}/>
            </div>
            <Friends/>
        </div>
    )
}