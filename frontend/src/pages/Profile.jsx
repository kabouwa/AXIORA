import { Card, Row, Col, Badge } from "react-bootstrap";
import { CircleUserRound } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { authUserSelector } from "@/store/auth/authSelectors";
import '@/styles/profile.css';
import LoadingScreen from "@/components/shared/LoadingScreen";
import { useEffect } from "react";
import { fetchAuthUser } from "@/store/auth/authThunks.";

export default function Profile() {
    const dispatch = useDispatch();
    const user = useSelector(authUserSelector);

    if (!user) {
        return <LoadingScreen />
    }

    const role = user.role === "manager" ? "Manager" : "Consultant";

    const informations = [
        { label: "Nom complet", value: user.name },
        { label: "Adresse e-mail", value: user.email },
        { label: "Téléphone", value: user.phone },
        { label: "Rôle", value: role },
        { label: "Spécialité", value: user.specialty },
        { label: "Membre depuis", value: user.created_at ? new Date(user.created_at).toLocaleDateString("fr-FR") : null },
    ];

    return (
        <div>
            <title>{user.name} | AXIORA</title>
            <div className="mb-4">
                <h2 className="fw-bold">Mon Profil</h2>
                <p className="text-slate-500">Consultez vos informations personnelles et professionnelles.</p>
            </div>

            <Card className="rounded-4 mb-4 animate-slide-up">
                <Card.Body className="p-4">
                    <div className="d-flex align-items-center gap-3">
                        <div className="profile-avatar">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <h4 className="fw-bold mb-1">{user.name}</h4>
                            <p className="text-slate-500 mb-2">{user.email}</p>
                            <Badge bg="primary">{role}</Badge>
                        </div>
                    </div>
                </Card.Body>
            </Card>

            <Card className="rounded-4 animate-slide-up">
                <Card.Body className="p-4">
                    <div className="d-flex align-items-center gap-2 mb-3">
                        <CircleUserRound size={22} className="text-primary" />
                        <h5 className="fw-semibold m-0">Informations personnelles</h5>
                    </div>

                    <hr />

                    <Row className="g-4">
                        {
                            informations.map(info => (
                                <Col xs={12} md={6} key={info.label}>
                                    <small className="text-slate-500">{info.label}</small>
                                    <div className="fw-semibold mt-1">{info.value || "Non renseigné"}</div>
                                </Col>
                            ))
                        }
                    </Row>
                </Card.Body>
            </Card>
        </div>
    )
}