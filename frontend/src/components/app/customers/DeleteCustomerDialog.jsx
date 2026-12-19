import { customersSelector } from "@/store/customers/customersSelector";
import { deleteCustomer } from "@/store/customers/customersThunk";
import { Button, Modal, Spinner } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Trash2 } from "lucide-react";

export default function DeleteCustomerDialog({ customer, onClose, onSuccess }) {
    const dispatch = useDispatch();
    const { loading } = useSelector(customersSelector);

    const handleDeleteCustomer = async () => {
        try {
            await dispatch(deleteCustomer(customer.uuid)).unwrap();
            onSuccess()
        } catch (e) { 
            e; sessionStorage.removeItem("deleted");
        } finally {
            onClose();
        }
    }

    return (
        <Modal show={customer !== null} onHide={onClose} centered backdrop={loading ? "static" : true} keyboard={!loading}>
            <Modal.Header className="border-0">
                <Modal.Title className="fw-bold fs-5">
                    Supprimer un client
                </Modal.Title>
            </Modal.Header>

            <Modal.Body className="pt-0">
                <div className="text-center mb-2">
                    <div className="bg-danger-subtle text-danger rounded-4 d-inline-flex align-items-center justify-content-center mb-3" style={{ width: "70px", height: "70px" }}>
                        <Trash2 size={32} />
                    </div>

                    <h5 className="fw-bold">Confirmer la suppression</h5>

                    <p className="text-slate-500 my-2">
                        Êtes-vous sûr de vouloir supprimer le client <br /> <strong className="text-dark">{customer?.name}</strong> ?
                    </p>

                    <small className="text-danger">
                        Cette action est irréversible.
                    </small>
                </div>
            </Modal.Body>

            <Modal.Footer className="border-0">
                <Button variant="light" onClick={onClose} disabled={loading}>
                    Annuler
                </Button>

                <Button variant="danger" onClick={handleDeleteCustomer} disabled={loading} className="d-flex align-items-center gap-2">
                    {loading ? <Spinner animation="border" size="sm" /> : <Trash2 size={18} />}
                    {loading ? "Suppression..." : "Supprimer"}
                </Button>
            </Modal.Footer>
        </Modal>
    )
}