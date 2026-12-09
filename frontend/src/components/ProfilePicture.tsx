export const defaultProfilePicture = "/user_images/profile_pictures/defaultPfp.jpg";

export default function ProfilePicture({ src, className }: { src: string; className: string }) {
    return (
        <img
            src={src}
            alt="Profile"
            className={className}
            onError={({ currentTarget }) => {
                currentTarget.src = defaultProfilePicture;
            }}
        />
    );
}
