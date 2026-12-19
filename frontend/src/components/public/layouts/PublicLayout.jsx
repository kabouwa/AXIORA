import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";
import { Container } from "react-bootstrap";

export default function PublicLayout({ children }) {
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