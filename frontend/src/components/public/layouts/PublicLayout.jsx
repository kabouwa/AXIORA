import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";
import { Container } from "react-bootstrap";
import { fetchAuthUser } from "@/store/auth/authThunks.";
import { TOKEN_KEY } from "@/api/axios";
import { isAuthenticatedSelector } from "@/store/auth/authSelectors";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";

export default function PublicLayout({ children }) {
    const dispatch = useDispatch();
    const isAuthenticated = useSelector(isAuthenticatedSelector);

    useEffect(() => {
        (() => {
            const token = localStorage.getItem(TOKEN_KEY);
            if (token && !isAuthenticated) {
                dispatch(fetchAuthUser())
            }
        })();
    }, [isAuthenticated, dispatch]);

    return (
        <div className="bg-mesh d-flex flex-column min-vh-100">
            <Header />

            <Container as={'main'} className="py-5 flex-grow-1">
                { children || <Outlet />}
            </Container>
            
            <Footer />
        </div>
    )
}