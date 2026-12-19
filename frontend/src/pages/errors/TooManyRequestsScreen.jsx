import { Button, Container } from "react-bootstrap";
import { RefreshCw, House } from "lucide-react";
import { Link } from "react-router-dom";
import { paths } from "@/app/routes/paths";

export default function TooManyRequestsScreen() {
    return (
        <Container style={{ minHeight: "80vh" }} className="d-flex flex-column align-items-center justify-content-center text-center py-5 animate-fade-in">
            <title>Trop de requêtes | AXIORA</title>

            <h1 className="display-1 fw-bold text-primary mb-3">429</h1>

            <h2 className="fw-bold mb-3">Trop de requêtes</h2>

            <p className="text-slate-500 mb-4">
                Vous avez effectué trop de requêtes. Veuillez patienter quelques instants avant de réessayer.
            </p>

            <div className="d-flex flex-wrap justify-content-center gap-3">
                <Button variant="outline-primary" onClick={() => window.location.reload()} className="d-flex align-items-center gap-2">
                    <RefreshCw size={18} /> Réessayer
                </Button>

                <Button as={Link} to={paths.home} className="d-flex align-items-center gap-2">
                    <House size={18} /> Accueil
                </Button>
            </div>
        </Container>
    )
}