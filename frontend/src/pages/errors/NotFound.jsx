import { Button, Container } from "react-bootstrap";
import { ArrowLeft, House, LayoutDashboard } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { paths } from "@/app/routes/paths";

export default function NotFound({ toDashboard = false}) {
    const navigate = useNavigate();

    return (
        <Container className="d-flex flex-column align-items-center justify-content-center text-center py-5" style={{ minHeight: "80vh" }}>
            <h1 className="display-1 fw-bold text-primary mb-3">404</h1>

            <h2 className="fw-bold mb-3">Page introuvable</h2>

            <p className="text-slate-500 mb-4">
                La page que vous recherchez n'existe pas ou a été déplacée.
            </p>

            <div className="d-flex flex-wrap justify-content-center gap-3">
                <Button variant="outline-primary" onClick={() => navigate(-1)} className="d-flex align-items-center gap-2">
                    <ArrowLeft size={18} />
                    Retour
                </Button>

                <Button as={Link} to={toDashboard ? paths.dashboard : paths.home} className="d-flex align-items-center gap-2">
                    {
                        toDashboard 
                        ? <> <LayoutDashboard size={18} /> Tableau de bord </>
                        : <> <House size={18} /> Accueil </>
                    }
                </Button>
            </div>
        </Container>
    )
}