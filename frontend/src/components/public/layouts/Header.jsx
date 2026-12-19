import { paths } from "@/app/routes/paths";
import MenuIcon from "@/assets/icons/Menu";
import { images } from "@/assets/images/images";
import { isAuthenticatedSelector } from "@/store/auth/authSelectors";
import { ArrowRight } from "lucide-react";
import { Container, Image, Nav, Navbar, NavbarBrand } from "react-bootstrap";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";


export default function Header() {
    const isAuthenticated = useSelector(isAuthenticatedSelector);

    return (
        <header className="border-bottom bg-surface sticky-top bg-blur">
            <Navbar expand="lg">
                <Container>
                    <NavbarBrand as={Link} to={paths.home} className="d-flex align-items-center gap-2">
                        <Image src={images.logoSymbol} alt="Axiora Logo" style={{ width: '30px' }} />
                        <span className="fw-bold">AXIORA</span>
                    </NavbarBrand>

                    <Navbar.Toggle aria-controls="navbar-links" className="border-0" >
                        <MenuIcon />
                    </Navbar.Toggle>

                    <Navbar.Collapse id="navbar-links">
                        <Nav className="ms-auto align-items-start align-items-lg-center">
                            <a href={paths.homeSections.hero} className="text-decoration-none text-primary btn">
                                Accueil
                            </a>

                            <a href={paths.homeSections.services} className="text-decoration-none text-primary btn text-nowrap">
                                Nos expertises
                            </a>

                            <a href={paths.homeSections.approach} className="text-decoration-none text-primary btn text-nowrap">
                                Notre approche
                            </a>

                            <a href={paths.homeSections.whyAxiora} className="text-decoration-none text-primary btn text-nowrap">
                                Pourquoi AXIORA ?
                            </a>

                            <Link to={isAuthenticated ? paths.dashboard : paths.login} className="btn btn-primary btn-sm w-100">
                                Espace de gestion <ArrowRight strokeWidth={2.5} />
                            </Link>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </header>
    )
}