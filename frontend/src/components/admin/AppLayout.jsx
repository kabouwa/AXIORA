import Header from "./Header";
import Navbar from "./Navbar";

export default function AppLayout() {
    return (
        <div>
            <Navbar />

            <main>
                <Header />

            </main>
        </div>
    )
}