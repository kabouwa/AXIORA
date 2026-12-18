import { paths } from "@/app/routes/paths";
import { images } from "@/assets/images/images";
import { services } from "@/data/services";
import { Col, Container, Image, Row } from "react-bootstrap";
import { Link } from "react-router-dom";


export default function Footer() {
    return (
        <footer className="bg-dark">
            <Container className="py-3">
                <Row className="g-4 py-4">
                    <Col xs={12} md={4}>
                        <div>
                            <Link to={paths.home} className="d-inline-flex align-items-center gap-2 text-decoration-none">
                                <Image src={images.logoSymbol} alt="Axiora Logo" style={{ width: '40px' }} />
                                <span className="fw-bold text-white fs-2">AXIORA</span>
                            </Link>
                            <p className="text-slate-300">
                                Cabinet de conseil dédié à l'accompagnement des entreprises, à leur transformation et à l'amélioration de leurs performances.
                            </p>
                        </div>
                    </Col>

                    <Col xs={6} md={4}>
                        <div>
                            <h5 className="text-white fw-medium">Navigation</h5>
                            <nav className="d-flex flex-column gap-2" aria-label="Navigation de pied de page">
                                <Link to={paths.home} className="text-decoration-none text-slate-300 hover-text-secondary">
                                    Accueil
                                </Link>

                                <Link to={paths.dashboard} className="text-decoration-none text-slate-300 hover-text-secondary">
                                    Espace de gestion
                                </Link>
                            </nav>
                        </div>
                    </Col>

                    <Col xs={6} md={4}>
                        <div>
                            <h5 className="text-white fw-medium">Nos expertises</h5>
                            <ul className="d-flex flex-column gap-2 text-slate-300 list-unstyled mb-0">
                                {services.map(service => (
                                    <li key={service.title}>
                                        {service.title}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Col>
                </Row>

                <hr className="text-slate-300" />

                <div className="d-flex flex-column flex-lg-row gap-2 align-items-center justify-content-lg-between text-slate-300 small text-center">
                    <p className="mb-0">
                        &copy; {new Date().getFullYear()} AXIORA. Tous droits réservés.
                    </p>
                    <p className="mb-0">
                        Conçu et développé par <span className="text-white fw-medium">Mohammed Rahali</span>
                    </p>
                </div>
            </Container>
        </footer>
    )
}