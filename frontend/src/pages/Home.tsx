import ChatHome from "./ChatHome";

function Home() {
    return (
        <>
            <h1>Rigel - The Chat App</h1>
            <p>Chat without a login:</p>
            <div className="out-star">
                <ChatHome />
            </div>
        </>
    )
}

export default Home