import ChatHome from "./ChatHome";

function Home() {
    return (
        <>
            <h1>Rigel - The Chat App</h1>
            <h2>Chat without a login:</h2>
            <div className="out-star">
                <ChatHome />
            </div>
        </>
    )
}

export default Home