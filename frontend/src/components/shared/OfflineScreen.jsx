import { Container, Row, Col } from "react-bootstrap";
import { WifiOff, RefreshCw } from "lucide-react";


export default function OfflineScreen() {
    return (
        <section className="min-vh-100 bg-mesh d-flex align-items-center py-5">
            <Container>
                <Row className="justify-content-center">
                    <Col xs={12} sm={10} md={7} lg={5}>
                        <div className="bg-surface border rounded-4 shadow-sm p-4 p-lg-5 text-center">
                            <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-4 p-4 mb-4">
                                <WifiOff size={40} strokeWidth={1.8} />
                            </div>

                            <h2 className="fw-bold mb-3">Vous êtes hors ligne</h2>
                            <p className="text-slate-500 mb-4">Impossible de se connecter à Internet. Vérifiez votre connexion réseau, puis réessayez.</p>

                            <button type="button" className="btn btn-primary w-100 justify-content-center" onClick={() => window.location.reload()}>
                                <RefreshCw size={18} /> Réessayer
                            </button>

                            <p className="text-slate-400 small mt-4 mb-0">AXIORA — Espace de gestion</p>
                        </div>
                    </Col>
                </Row>
            </Container>
        </section>
    )
}