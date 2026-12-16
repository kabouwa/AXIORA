import { Outlet } from "react-router-dom";
import Header from "./Header";
import Navbar from "./Navbar";

export default function AppLayout() {
    return (
        <div>
            <Navbar />

            <main>
                <Header />

                <Outlet />
            </main>
        </div>
    )
}