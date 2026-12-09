import { useState, useEffect } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { getUser } from "../../../cookie-funcs";
import ProfilePicture, { defaultProfilePicture } from "../components/ProfilePicture";
import './Header.css';
import { getHttpUrl } from "../env_ip";

function Header() {
    const [rightNavigation, setRightNavigation] = useState(
        <nav className="nav-right">
            <NavLink to="/register" >Register</NavLink> | <NavLink to="/login" >Login</NavLink> 
        </nav>
    );
    const [leftNavigation, setLeftNavigation] = useState(
        <nav className="nav-left"></nav>
    );

    const [imagePath, setImagePath] = useState(defaultProfilePicture);
    
    const [searchParams] = useSearchParams();
    const [userId, setUserId] = useState<number | null>(null);

    useEffect(() => {
        let active = true;
        getUser().then(id => {
            if (active) {
                setUserId(id);
                setImagePath(getHttpUrl(`user-pfp/${id}`));
            }
        });
        setLeftNavigation(
            <nav className="nav-left">
                <NavLink to="/clusters" >Clusters</NavLink> 
            </nav>
        );
        return () => { active = false; };
    }, []);

    useEffect(() => {
        if (userId === null) return;
        const profilePath = `/profile?user-id=${userId}`;
        setRightNavigation(
            <nav className="nav-right">
                <NavLink to={profilePath} className="route-pfp-circle-cropper">
                    <ProfilePicture src={imagePath} className="base-img" />
                </NavLink>
            </nav>
        );
    }, [userId]);

    
    return (
        <header className="header">
            {leftNavigation}
            <NavLink to="/" ><h1>Rigel</h1></NavLink>
            {rightNavigation}
        </header>
    )
}

export default Header;
