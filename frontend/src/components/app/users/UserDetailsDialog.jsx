import { Modal, Button, Badge, Row, Col } from "react-bootstrap";
import { UserRound, ContactRound, History, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { paths } from "@/app/routes/paths";
import { formatDate } from "@/utils/date";
import { formatPhone } from "@/utils/phone";
import UserAvatar from "@/components/shared/UserAvatar";
import { useSelector } from "react-redux";
import { authUserSelector } from "@/store/auth/authSelectors";

export default function UserDetailsDialog({ user, onClose }) {
    const authUser = useSelector(authUserSelector);

    const rolesLabels = {
        manager: "Manager",
        consultant: "Consultant"
    };

    return (
        <Modal show={!!user?.uuid} onHide={onClose} centered size="lg" scrollable >
            <Modal.Header closeButton>
                <Modal.Title className="fw-bold d-flex align-items-center gap-2">
                    <UserRound size={24} /> Détails de l'utilisateur
                </Modal.Title>
            </Modal.Header>

            <Modal.Body className="p-4">
                <div className="d-flex align-items-center gap-3">
                    <UserAvatar size={70} fontSize={28}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </UserAvatar>

                    <div>
                        <h4 className="fw-bold mb-1">{user?.name}</h4>
                        <p className="text-slate-500 mb-2">{user?.email}</p>
                        <Badge bg={user?.role === "manager" ? "primary" : "info"} className="rounded-pill px-3 py-2 fw-medium">
                            {rolesLabels[user?.role] || user?.role}
                        </Badge>
                        {user?.uuid === authUser?.uuid && <Badge className="rounded-pill px-3 py-2 fw-medium bg-success ms-2">Vous</Badge>}
                    </div>
                </div>

                <hr className="my-4" />

                <h5 className="fw-bold d-flex align-items-center gap-2 mb-4">
                    <ContactRound size={22} className="text-primary" /> Informations personnelles
                </h5>

                <Row className="g-4">
                    <Col xs={12} md={6}>
                        <small className="text-slate-500">Nom complet</small>
                        <p className="fw-semibold mb-0">{user?.name || "Non renseigné"}</p>
                    </Col>

                    <Col xs={12} md={6}>
                        <small className="text-slate-500">Adresse e-mail</small>

                        <p className="fw-semibold mb-0">
                            {user?.email ? (
                                <a href={`mailto:${user.email}`} className="text-decoration-none hover-text-primary">{user.email}</a>
                            ) : "Non renseigné"}
                        </p>
                    </Col>

                    <Col xs={12} md={6}>
                        <small className="text-slate-500">Téléphone</small>

                        <p className="fw-semibold mb-0">
                            {user?.phone ? (
                                <a href={`tel:${user.phone}`} className="text-decoration-none hover-text-primary">{formatPhone(user.phone)}</a>
                            ) : "Non renseigné"}
                        </p>
                    </Col>

                    <Col xs={12} md={6}>
                        <small className="text-slate-500">Rôle</small>
                        <p className="fw-semibold mb-0">{rolesLabels[user?.role] || user?.role || "Non renseigné"}</p>
                    </Col>

                    <Col xs={12}>
                        <small className="text-slate-500">Spécialité</small>
                        <p className="fw-semibold mb-0">{user?.specialty || "Non renseignée"}</p>
                    </Col>
                </Row>

                <hr className="my-4" />

                <h5 className="fw-bold d-flex align-items-center gap-2 mb-4">
                    <History size={22} className="text-primary" /> Informations du compte
                </h5>

                <Row className="g-4">
                    <Col xs={12} md={6}>
                        <small className="text-slate-500">Date de création</small>
                        <p className="fw-semibold mb-0">{formatDate(user?.created_at)}</p>
                    </Col>

                    <Col xs={12} md={6}>
                        <small className="text-slate-500">Dernière modification</small>
                        <p className="fw-semibold mb-0">{formatDate(user?.updated_at)}</p>
                    </Col>
                </Row>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="outline-secondary" onClick={onClose}>
                    Fermer
                </Button>

                {user?.uuid && (
                    <Button as={Link} to={paths.users.update(user.uuid)} className="d-flex align-items-center gap-2" onClick={onClose}>
                        <Pencil size={16} /> Modifier
                    </Button>
                )}
            </Modal.Footer>
        </Modal>
    )
}