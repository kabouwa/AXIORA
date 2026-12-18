import { images } from "@/assets/images/images";
import { ArrowRight } from "lucide-react";
import { Col, Container, Image, Row } from "react-bootstrap";


export default function Hero() {
    return (
        <section className=" py-5" id="hero">
            <Container className="py-lg-5">
                <Row className="align-items-center g-5">
                    <Col xs={12} lg={6}>
                        <div className="d-flex flex-column align-items-start gap-3 animate-slide-right">
                            <span className="text-primary fw-semibold text-uppercase small">
                                Cabinet de conseil
                            </span>

                            <h1 className="display-4 fw-bold text-dark">
                                Votre ambition. <span className="text-primary">Notre expertise.</span>
                            </h1>

                            <p className="fs-5 text-slate-500">
                                AXIORA accompagne les entreprises dans leurs transformations, leurs décisions stratégiques et l'amélioration durable de leurs performances.
                            </p>

                            <a href="#services" className="btn btn-primary btn-lg">
                                Découvrir nos expertises <ArrowRight strokeWidth={2.5} />
                            </a>
                        </div>
                    </Col>

                    <Col xs={12} lg={6} className="animate-slide-left">
                        <Image src={images.hero} alt="Accompagnement et conseil aux entreprises" fluid className="rounded-4" />
                    </Col>
                </Row>
            </Container>
        </section>
    )
}