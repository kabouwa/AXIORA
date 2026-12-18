import { services } from "@/data/services";
import { Card, Col, Container, Row } from "react-bootstrap";
import "./services.css";


function ServiceCard({ icon: Icon, title, description }) {
    return (
        <Card className="h-100 service-card">
            <Card.Body className="p-4">
                <div className="service-icon mb-4">
                    <Icon size={28} strokeWidth={1.8} />
                </div>

                <h5 className="fw-semibold text-dark">
                    {title}
                </h5>

                <p className="text-slate-500 mb-0">
                    {description}
                </p>
            </Card.Body>
        </Card>
    )
}


export default function Services() {
    return (
        <section id="services" className="bg-surface py-5 rounded-4 animate-slide-up">
            <Container className="py-lg-4">
                <div className="text-center mb-5">
                    <span className="text-primary fw-semibold text-uppercase small">
                        Nos domaines d'expertise
                    </span>

                    <h2 className="fw-bold display-6 text-dark mt-3">
                        Des solutions adaptées à vos ambitions.
                    </h2>

                    <p className="text-slate-500">
                        Un accompagnement sur mesure pour répondre aux enjeux de votre entreprise.
                    </p>
                </div>

                <Row className="g-4">
                    {services.map(service => (
                        <Col key={service.title} xs={12} sm={6} lg={3}>
                            <ServiceCard {...service} />
                        </Col>
                    ))}
                </Row>
            </Container>
        </section>
    )
}