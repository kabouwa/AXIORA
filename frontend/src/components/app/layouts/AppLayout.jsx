import { Outlet } from "react-router-dom";
import AppHeader from "./AppHeader";
import AppNavbar from "./AppNavbar";
import { useEffect, useState } from "react";

export const NAVBAR_KEY = 'axiora_navbar';

export default function AppLayout() {
    const [sidebarOpened, setSidebarOpened] = useState(() => localStorage.getItem(NAVBAR_KEY) === "1");

    const onToggleSidebar = () => {
        setSidebarOpened(opened =>  !opened );
    }

    const onCloseSidebar = () => {
        setSidebarOpened(false);
    }

    useEffect(() => {
        localStorage.setItem(NAVBAR_KEY, sidebarOpened ? "1" : "0");
    }, [sidebarOpened]);

    

    return (
        <div className="d-flex align-items-stretch">
            <AppNavbar sidebarOpened={sidebarOpened} onCloseSidebar={onCloseSidebar} />
            
            <main className="flex-grow-1" style={{ minWidth: 0 }}>
                <AppHeader sidebarOpened={sidebarOpened} onToggleSidebar={onToggleSidebar} />

                <div className="p-3 p-lg-5">
                    <Outlet />
                </div>

            </main>
        </div>
    )
}