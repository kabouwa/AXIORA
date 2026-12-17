import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";
import { Container } from "react-bootstrap";

export default function PublicLayout() {
    return (
        <div className=" bg-mesh">
            <Header />

            <Container as={'main'} className="py-5">
                <Outlet />
            </Container>
            
            <Footer />
        </div>
    )
}