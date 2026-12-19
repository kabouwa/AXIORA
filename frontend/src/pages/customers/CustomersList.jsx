import { customersSelector } from "@/store/customers/customersSelector";
import { deleteCustomer, fetchCustomers } from "@/store/customers/customersThunk";
import { Building2, Plus, Search, Eye, Pencil, Trash2, CircleAlert, RefreshCw, CircleCheckBig } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button, Card, Form, Table, Spinner, Alert, Dropdown } from "react-bootstrap";
import { Link, useSearchParams } from "react-router-dom";
import CustomerDetailsDialog from "@/components/app/customers/CustomerDetailsDialog";
import { formatPhone } from "@/utils/phone";
import { paths } from "@/app/routes/paths";
import DeleteDialog from "@/components/shared/dialogs/DeleteDialog";
import { useSuccessMessages } from "@/hooks/useSuccessMessages";

export default function CustomersList() {
    const [customerToDelete, setCustomerToDelete] = useState(null);
    const [showCustomer, setShowCustomer] = useState({});

    const dispatch = useDispatch();
    const { customers: originalCustomersList, loading, errors } = useSelector(customersSelector);
    useEffect(() => {
        if ( originalCustomersList === null) {
            dispatch(fetchCustomers());
        }
    }, [dispatch, originalCustomersList]);


    const [searchParams, setSearchParams] = useSearchParams();
    const search = searchParams.get("search")?.trim() || "";
    const industryFilter = searchParams.get("industry")?.trim() || "";

    const setSearch = value => {
        setSearchParams(params => {
            if (value) {
                params.set('search', value)
            }else {
                params.delete('search');
            }
            return params;
        }, { replace: true});
    };

    const setIndustry = value => {
        setSearchParams(params => {            
            if (value) {
                params.set('industry', value)
            }else {
                params.delete('industry');
            }
            return params;
        }, { replace: true});
    };

    const customers = originalCustomersList?.filter(({ name, email, phone, address, contact_person, industry }) => {
        const q = search.trim().toLowerCase();

        const matchesSearch =
            !q ||
            name?.toLowerCase().includes(q) ||
            email?.toLowerCase().includes(q) ||
            phone?.includes(q) ||
            address?.toLowerCase().includes(q) ||
            contact_person?.toLowerCase().includes(q);

        const matchesIndustry = !industryFilter || industry === industryFilter;

        return matchesSearch && matchesIndustry;
    }) ?? null;


    const industries = !originalCustomersList ? [] : [...new Set(originalCustomersList.map(({ industry }) => industry))];

    const { successMessages, hideSuccessMessage, showSuccessMessage } = useSuccessMessages({
        created: {
            show: sessionStorage.getItem("customer_created") === "1",
            label: "Le client a été créé avec succès."
        },
        updated: {
            show: sessionStorage.getItem("customer_updated") === "1",
            label: "Le client a été modifé avec succès."
        },
        deleted: {
            show: false,
            label: "Le client a été supprimé avec succès."
        }
    });

    useEffect(() => {
        sessionStorage.removeItem("customer_created");
        sessionStorage.removeItem("customer_updated");
    }, []);

    const handleDeleteCustomer= async () => {
       if (!customerToDelete?.uuid) return;
       try {
           const success = await dispatch(deleteCustomer(customerToDelete.uuid)).unwrap();
           if (success === true) {
                showSuccessMessage("deleted");
            }
       } catch (e) { e }finally {
           setCustomerToDelete(null);
       }
    };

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

                <Button className="d-flex align-items-center gap-2" as={Link} to={paths.customers.create}>
                    <Plus size={20} /> Nouveau client
                </Button>
            </div>

            {errors?.message && !loading && (
                <div className="animate-expand-down">
                    <div>
                        <Alert variant="danger" className="d-flex flex-wrap align-items-center justify-content-between gap-3" dismissible={customers !== null}>
                            <div className="d-flex align-items-center gap-2">
                                <CircleAlert size={22} className="flex-shrink-0" />
                                <span>{errors.message}</span>
                            </div>
                            {customers === null ? (
                                <Button variant="outline-danger" size="sm" className="d-flex align-items-center gap-2" onClick={() => dispatch(fetchCustomers())}>
                                    <RefreshCw size={16} /> Réessayer
                                </Button>
                            ) : null}
                        </Alert>
                    </div>
                </div>
            )}

            {Object.entries(successMessages).map( ([key, alert]) => alert.show ? (
                <div className="animate-expand-down" key={key}>
                    <Alert variant="success" className="d-flex align-items-start gap-2 rounded-3 fade fw-semibold" dismissible onClose={() => hideSuccessMessage(key)}>
                        <CircleCheckBig size={20} className="flex-shrink-0 mt-1" /> {alert.label}
                    </Alert>
                </div>
            ) : null)}

            <Card className="rounded-4 animate-slide-up">
                <Card.Body>
                    <div className="d-flex flex-column flex-md-row gap-2">
                        <div className="input-icon flex-grow-1">
                            <Search size={20} />
                            <Form.Control placeholder="Rechercher un client..." disabled={loading || originalCustomersList === null} value={search} onChange={e => setSearch(e.target.value)} />
                        </div>

                        <Dropdown>
                            <Dropdown.Toggle variant="outline-primary" className="w-100 h-100" disabled={loading || originalCustomersList === null}>
                                {industryFilter || "Tous les secteurs"}
                            </Dropdown.Toggle>

                            <Dropdown.Menu align="end">
                                <Dropdown.Item active={!industryFilter} onClick={() => setIndustry("")}>
                                    Tous les secteurs
                                </Dropdown.Item>

                                <Dropdown.Divider />

                                {industries.map(industry => (
                                    <Dropdown.Item key={industry} active={industry === industryFilter} onClick={() => setIndustry(industry)}>
                                        {industry}
                                    </Dropdown.Item>
                                ))}
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>

                    {customers !== null && (
                        <p className="text-slate-500 my-2">
                            {customers.length} {customers.length === 1 ? "client trouvé" : "clients trouvés"}
                        </p>
                    )}

                    <Table responsive hover className="align-middle mb-0 rounded-4 overflow-hidden">
                        <thead>
                            <tr>
                                <th style={{  minWidth: '200px' }}>Entreprise</th>
                                <th>Téléphone</th>
                                <th style={{  minWidth: '200px' }}>Contact</th>
                                <th style={{  minWidth: '200px' }}>Secteur d'activité</th>
                                <th className="text-end"><span className="me-5">Actions</span></th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading || (customers === null && !errors?.message) ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-5">
                                        <Spinner animation="border" variant="primary" role="status" />
                                        <p className="text-slate-500 mt-3 mb-0">
                                            Chargement des clients...
                                        </p>
                                    </td>
                                </tr>
                            ) : errors?.message && customers === null ? (
                                <tr>
                                    <td colSpan={5} className="text-center text-slate-500 py-5">
                                        Impossible de charger les clients.
                                    </td>
                                </tr>
                            ) : customers.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center text-slate-500 py-5">
                                        <Building2 size={35} className="mb-3" />
                                        <p className="mb-0">Aucun client trouvé.</p>
                                    </td>
                                </tr>
                            ) : (
                                customers.map(customer => (
                                    <tr key={customer.uuid}>
                                        <td className="fw-semibold">{customer.name}</td>
                                        <td>
                                            <a href={`tel:${formatPhone(customer.phone)}`} className="hover-text-primary">{formatPhone(customer.phone)}</a>
                                        </td>
                                        <td>{customer.contact_person || "—"}</td>
                                        <td>{customer.industry || "—"}</td>
                                        <td>
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button variant="outline-primary" size="sm" aria-label="Consulter" onClick={() => setShowCustomer(customer)}>
                                                    <Eye size={16} />
                                                </Button>

                                                <Button variant="outline-secondary" size="sm" aria-label="Modifier" as={Link} to={paths.customers.update(customer.uuid)}>
                                                    <Pencil size={16} />
                                                </Button>

                                                <Button variant="outline-danger" size="sm" aria-label="Supprimer" onClick={() => setCustomerToDelete(customer)}>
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

            <CustomerDetailsDialog customer={showCustomer} onClose={() => setShowCustomer({})} />
            <DeleteDialog show={!!customerToDelete?.uuid} 
                title="Supprimer un client"
                message={(<>Êtes-vous sûr de vouloir supprimer le client <strong>{customerToDelete?.name}</strong></>)} 
                loading={loading}
                onClose={() => setCustomerToDelete(null)}
                onConfirm={handleDeleteCustomer}
                />
        </>
    )
}