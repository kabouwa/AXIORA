import { Button, Container } from "react-bootstrap";
import { ArrowLeft, House, LayoutDashboard } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { paths } from "@/app/routes/paths";

export default function Forbidden({ toDashboard = false}) {
    const navigate = useNavigate();

    return (
        <Container className="d-flex flex-column align-items-center justify-content-center text-center py-5" style={{ minHeight: "65vh" }}>
            <h1 className="display-1 fw-bold text-primary mb-3">403</h1>

            <h2 className="fw-bold mb-3">Accès interdit</h2>

            <p className="text-slate-500 mb-4">
                Vous ne disposez pas des autorisations nécessaires pour accéder à cette page.
            </p>

            <div className="d-flex flex-wrap justify-content-center gap-3">
                <Button variant="outline-primary" onClick={() => navigate(-1)} className="d-flex align-items-center gap-2">
                    <ArrowLeft size={18} />
                    Retour
                </Button>

                <Button as={Link} to={paths.dashboard} className="d-flex align-items-center gap-2">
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