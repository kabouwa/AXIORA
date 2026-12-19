import { Modal, Button, Spinner } from "react-bootstrap";
import { Trash2 } from "lucide-react";

export default function DeleteDialog({ show, title, message, loading, onClose, onConfirm }) {
    return (
        <Modal show={show} onHide={loading ? undefined : onClose} centered backdrop={loading ? "static" : true} keyboard={!loading}>
            <Modal.Header closeButton={!loading}>
                <Modal.Title className="fw-bold">{title}</Modal.Title>
            </Modal.Header>

            <Modal.Body className="text-center p-4">
                <div className="d-flex align-items-center justify-content-center rounded-circle bg-danger bg-opacity-10 text-danger mx-auto mb-4" style={{ width: "70px", height: "70px" }}>
                    <Trash2 size={30} />
                </div>

                <h5 className="fw-bold mb-3">Confirmer la suppression</h5>

                <p className="text-slate-500 mb-2">{message}</p>

                <p className="text-danger small mb-0">Cette action est irréversible.</p>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="light" disabled={loading} onClick={onClose}>
                    Annuler
                </Button>

                <Button variant="danger" disabled={loading} onClick={onConfirm} className="d-flex align-items-center gap-2">
                    {loading ? <Spinner animation="border" size="sm" /> : <Trash2 size={16} />}
                    {loading ? "Suppression en cours..." : "Supprimer"}
                </Button>
            </Modal.Footer>
        </Modal>
    )
}