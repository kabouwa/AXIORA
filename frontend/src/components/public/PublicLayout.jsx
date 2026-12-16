import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";



export default function PublicLayout() {
    return (
        <div>
            <Header />

            <main>
                <Outlet />
            </main>

            <Footer />
        </div>
    )
}