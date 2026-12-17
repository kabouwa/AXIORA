import { approach } from "@/data/approach";
import { Col, Container, Row } from "react-bootstrap";
import "./approach.css";


function ApproachStep({ icon: Icon, title, description, number }) {
    return (
        <div className="d-flex flex-column align-items-center text-center gap-3">
            <div className="approach-icon">
                <Icon size={32} strokeWidth={1.8} />
                <span className="approach-number">
                    {number}
                </span>
            </div>

            <h4 className="fw-semibold text-dark mb-0">
                {title}
            </h4>

            <p className="text-slate-500 mb-0">
                {description}
            </p>
        </div>
    )
}


export default function Approach() {
    return (
        <section className="bg-background py-5" id="approach">
            <Container className="py-lg-5">
                <div className="text-center mb-5">
                    <span className="text-primary fw-semibold text-uppercase small">
                        Notre approche
                    </span>

                    <h2 className="fw-bold display-6 text-dark mt-3">
                        De vos enjeux à des résultats concrets.
                    </h2>

                    <p className="text-slate-500">
                        Une démarche structurée, collaborative et adaptée à vos besoins.
                    </p>
                </div>

                <Row className="g-5">
                    {approach.map((step, index) => (
                        <Col key={step.title} xs={12} md={4}>
                            <ApproachStep {...step} number={index + 1} />
                        </Col>
                    ))}
                </Row>
            </Container>
        </section>
    )
}