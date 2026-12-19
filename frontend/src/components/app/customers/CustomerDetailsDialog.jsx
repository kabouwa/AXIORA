import { paths } from "@/app/routes/paths";
import { formatDate } from "@/utils/date";
import { Building2, Pencil, ContactRound, History } from "lucide-react";
import { Button, Modal, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";

const customerAvatarStyle = {
    width: "65px",
    height: "65px",
    borderRadius: "14px",
    backgroundColor: "rgba(0, 120, 181, 0.1)",
    color: "var(--primary)"
};

export default function CustomerDetailsDialog({ customer= {}, onClose }) {    
    const informations = [
        { label: "Raison sociale", value: customer.name },
        { label: "Secteur d'activité", value: customer.industry },
        { label: "Personne de contact", value: customer.contact_person },
        {
            label: "Téléphone",
            value: customer.phone && (
                <a href={`tel:${customer.phone}`} className="text-dark hover-text-primary">
                    {customer.phone}
                </a>
            )
        },
        {
            label: "Adresse e-mail",
            value: customer.email && (
                <a href={`mailto:${customer.email}`} className="text-dark hover-text-primary">
                    {customer.email}
                </a>
            )
        },
        { label: "Adresse", value: customer.address }
    ];

    return (
        <Modal show={Object.keys(customer).length > 0} onHide={onClose} centered size="lg" scrollable>

            <Modal.Header closeButton>
                <Modal.Title className="fw-bold fs-5">
                    Détails du client
                </Modal.Title>
            </Modal.Header>

            <Modal.Body className="p-4">
                <div className="d-flex align-items-center gap-3 mb-4">
                    <div className="d-flex align-items-center justify-content-center flex-shrink-0" style={customerAvatarStyle}>
                        <Building2 size={30} />
                    </div>

                    <div>
                        <h4 className="fw-bold mb-1">{customer.name}</h4>
                        <p className="text-slate-500 mb-0">{customer.industry || "Secteur non renseigné"}</p>
                    </div>
                </div>

                <hr className="my-4" />

                <h6 className="fw-bold d-flex align-items-center gap-2 mb-3">
                    <ContactRound size={20} className="text-primary" /> Informations du client
                </h6>

                <Row className="g-4">
                    {informations.map(({ label, value }) => (
                        <Col xs={12} sm={6} key={label}>
                            <small className="text-slate-500">{label}</small>
                            <p className="fw-semibold mb-0 mt-1 text-break">{value || "Non renseigné"}</p>
                        </Col>
                    ))}
                </Row>

                <hr className="my-4" />

                <h6 className="fw-bold d-flex align-items-center gap-2 mb-3">
                    <History size={20} className="text-primary" /> Informations complémentaires
                </h6>

                <Row className="g-3">
                    <Col xs={12} sm={6}>
                        <small className="text-slate-500">Date de création</small>
                        <p className="fw-semibold mb-0 mt-1">{formatDate(customer.created_at)}</p>
                    </Col>

                    <Col xs={12} sm={6}>
                        <small className="text-slate-500">Dernière modification</small>
                        <p className="fw-semibold mb-0 mt-1">{formatDate(customer.updated_at)}</p>
                    </Col>
                </Row>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="outline-secondary" onClick={onClose}>Fermer</Button>

                <Button className="d-flex align-items-center gap-2" as={Link} to={paths.customers.update(customer.uuid)} >
                    <Pencil size={16} /> Modifier
                </Button>
            </Modal.Footer>
        </Modal>
    )
}