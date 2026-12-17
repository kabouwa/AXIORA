import { images } from "@/assets/images/images";
import { CheckCircle2 } from "lucide-react";
import { Col, Container, Image, Row } from "react-bootstrap";
import commitments from '@/data/commitments.json';

export default function WhyAxiora() {
    return (
        <section className="bg-surface py-5 my-4 rounded-4" id="why-axiora">
            <Container className="py-lg-5">
                <Row className="align-items-center g-5">
                    <Col xs={12} lg={6}>
                        <Image src={images.whyAxiora} alt="Équipe de consultants AXIORA" className="rounded-4" fluid />
                    </Col>

                    <Col xs={12} lg={6}>
                        <span className="text-primary fw-semibold text-uppercase small">
                            Pourquoi AXIORA ?
                        </span>

                        <h2 className="display-6 fw-bold text-dark mt-3 mb-4">
                            Un partenaire engagé à vos côtés.
                        </h2>

                        <div className="d-flex flex-column gap-4">
                            {commitments.map(commitment => (
                                <div key={commitment.title} className="d-flex align-items-start gap-3">
                                    <CheckCircle2 className="text-primary flex-shrink-0 mt-1" size={26} />

                                    <div>
                                        <h5 className="fw-semibold text-dark">
                                            {commitment.title}
                                        </h5>

                                        <p className="text-slate-500 mb-0">
                                            {commitment.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Col>
                </Row>
            </Container>
        </section>
    )
}