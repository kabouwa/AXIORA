import { customersSelector } from "@/store/customers/customersSelector";
import { fetchCustomers } from "@/store/customers/customersThunk";
import { Building2, Plus, Search, Eye, Pencil, Trash2, CircleAlert, RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button, Card, Form, Table, Spinner, Alert } from "react-bootstrap";

export default function CustomersList() {
    const dispatch = useDispatch();
    const { customers, loading, errors } = useSelector(customersSelector);

    useEffect(() => {
        if ( customers === null) {
            dispatch(fetchCustomers());
        }
    }, [dispatch]);

    return (
        <>
            <title>Clients | AXIORA</title>
            
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 animate-fade-in">
                <div>
                    <h2 className="fw-bold d-flex align-items-center gap-2">
                        <Building2 size={30} /> Gestion des clients
                    </h2>
                    <p className="text-slate-500 mb-0">
                        Consultez et gérez les clients de votre cabinet.
                    </p>
                </div>

                <Button className="d-flex align-items-center gap-2">
                    <Plus size={20} /> Nouveau client
                </Button>
            </div>

            {errors?.message && !loading && (
                <div className="animate-expand-down">
                    <div>
                        <Alert variant="danger" className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                            <div className="d-flex align-items-center gap-2">
                                <CircleAlert size={22} className="flex-shrink-0" />
                                <span>{errors.message}</span>
                            </div>

                            <Button variant="outline-danger" size="sm" className="d-flex align-items-center gap-2" onClick={() => dispatch(fetchCustomers())}>
                                <RefreshCw size={16} /> Réessayer
                            </Button>
                        </Alert>
                    </div>
                </div>
            )}

            <Card className="rounded-4 animate-slide-up">
                <Card.Body>
                    <div className="input-icon mb-4">
                        <Search size={20} />
                        <Form.Control placeholder="Rechercher un client..." disabled={loading} />
                    </div>

                    <Table responsive hover className="align-middle mb-0 rounded-4 overflow-hidden">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th>E-mail</th>
                                <th>Téléphone</th>
                                <th>Secteur d'activité</th>
                                <th>Contact</th>
                                <th className="text-end"><span className="me-4">Actions</span></th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading || (customers === null && !errors?.message) ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-5">
                                        <Spinner animation="border" variant="primary" role="status" />
                                        <p className="text-slate-500 mt-3 mb-0">
                                            Chargement des clients...
                                        </p>
                                    </td>
                                </tr>
                            ) : errors?.message ? (
                                <tr>
                                    <td colSpan={6} className="text-center text-slate-500 py-5">
                                        Impossible de charger les clients.
                                    </td>
                                </tr>
                            ) : customers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center text-slate-500 py-5">
                                        <Building2 size={35} className="mb-3" />
                                        <p className="mb-0">Aucun client trouvé.</p>
                                    </td>
                                </tr>
                            ) : (
                                customers.map(customer => (
                                    <tr key={customer.uuid}>
                                        <td className="fw-semibold">{customer.name}</td>
                                        <td>{customer.email || "—"}</td>
                                        <td>{customer.phone || "—"}</td>
                                        <td>{customer.industry || "—"}</td>
                                        <td>{customer.contact_person || "—"}</td>
                                        <td>
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button variant="outline-primary" size="sm" aria-label="Consulter">
                                                    <Eye size={16} />
                                                </Button>

                                                <Button variant="outline-secondary" size="sm" aria-label="Modifier">
                                                    <Pencil size={16} />
                                                </Button>

                                                <Button variant="outline-danger" size="sm" aria-label="Supprimer">
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>
        </>
    )
}