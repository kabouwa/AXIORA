import { Outlet } from "react-router-dom";
import Header from "./Header";
import Navbar from "./Navbar";
import ManagerOnly from "@/guards/ManagerOnly";

export default function AppLayout() {
    return (
        <div className="d-flex align-items-stretch">
            <Navbar />

            <main className="flex-grow-1">
                <Header />

                <Outlet />
            </main>
        </div>
    )
}