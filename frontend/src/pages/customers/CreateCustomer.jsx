import { paths } from "@/app/routes/paths";
import useForm from "@/hooks/useForm";
import { customersSelector } from "@/store/customers/customersSelector";
import { clearCustomerErrors, setCustomerErrors } from "@/store/customers/customersSlice";
import { createCustomer } from "@/store/customers/customersThunk";
import { ArrowLeft, Building2, ContactRound, Plus, CircleAlert } from "lucide-react";
import { Button, Card, Form, Row, Col, Alert, Spinner } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

export default function CreateCustomer() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loading, errors} = useSelector(customersSelector);
    const { onChange, onSubmit, isDirty } = useForm({
        name: "",
        email: "",
        phone: "",
        address: "",
        contact_person: "",
        industry: ""
    }, clearCustomerErrors);

    const validate = data => {
        const name = data.name?.trim();
        const validated = {
            name: name.slice(0, 1).toUpperCase() + name.slice(1),
            email: data.email.trim(),
            phone: data.phone.trim(),
            address: data.address.trim(),
            contact_person: data.contact_person.trim(),
            industry: data.industry.trim()
        };

        const validationErrors = {};

        for (const key of Object.keys(validated)) {
            if (validated[key].length === 0) {
                validationErrors[key] = ["Ce champ est obligatoire."];
            }
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^0[567]\d{8}$/;

        if (validated.email && !emailRegex.test(validated.email)) {
            validationErrors.email = ["L'adresse e-mail est invalide."];
        }

        if (validated.phone && !phoneRegex.test(validated.phone)) {
            validationErrors.phone = ["Le numéro de téléphone est invalide."];
        }

        dispatch(setCustomerErrors(validationErrors));

        return Object.keys(validationErrors).length === 0;
    };

    const handleCreateCustomer = async data => {
        const validated = validate(data);

        if (!validated) return;

        try {
            await dispatch(createCustomer(data)).unwrap();
            sessionStorage.setItem('customer_created', '1');
            navigate(paths.customers.index);
        }catch(e){ e }
    }

    return (
        <>
            <title>Nouveau client | AXIORA</title>

            <div className="mb-4 animate-fade-in">
                <Button variant="link" className="text-slate-500 text-decoration-none p-0 mb-3 d-inline-flex gap-2" as={Link} to={paths.customers.index}>
                    <ArrowLeft size={18} /> Retour aux clients
                </Button>

                <h2 className="fw-bold d-flex align-items-center gap-2">
                    <Building2 size={30} /> Nouveau client
                </h2>

                <p className="text-slate-500 mb-0">
                    Ajoutez une nouvelle entreprise à votre portefeuille clients.
                </p>
            </div>

            {errors?.message && (
                <div className="animate-expand-down">
                    <div>
                        <Alert variant="danger" className="d-flex align-items-start gap-2">
                            <CircleAlert size={22} className="flex-shrink-0" />
                            <span>{errors.message}</span>
                        </Alert>
                    </div>
                </div>
            )}

            <Form onSubmit={onSubmit(handleCreateCustomer)} action={paths.customers.index} method="POST" noValidate>
                <Card className="rounded-4 mb-4 animate-slide-up">
                    <Card.Body className="p-4">
                        <h5 className="fw-bold d-flex align-items-center gap-2">
                            <Building2 size={22} className="text-primary" /> Informations de l'entreprise
                        </h5>

                        <p className="text-slate-500 small">
                            Renseignez les informations générales de l'entreprise.
                        </p>

                        <hr className="my-4" />

                        <Row className="g-4">
                            <Col xs={12} md={6}>
                                <Form.Group controlId="customer-name">
                                    <Form.Label>Entreprise <span className="text-danger">*</span></Form.Label>
                                    <Form.Control name="name" placeholder="Ex. Atlas Conseil SARL" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.name} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.name?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="customer-industry">
                                    <Form.Label>Secteur d'activité</Form.Label>
                                    <Form.Control name="industry" placeholder="Ex. Informatique" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.industry} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.industry?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                <Card className="rounded-4 mb-4 animate-slide-up">
                    <Card.Body className="p-4">
                        <h5 className="fw-bold d-flex align-items-center gap-2">
                            <ContactRound size={22} className="text-primary" /> Coordonnées
                        </h5>

                        <p className="text-slate-500 small">
                            Renseignez les coordonnées et les informations de contact du client.
                        </p>

                        <hr className="my-4" />

                        <Row className="g-4">
                            <Col xs={12}>
                                <Form.Group controlId="customer-contact">
                                    <Form.Label>Personne de contact</Form.Label>
                                    <Form.Control name="contact_person" placeholder="Nom complet" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.contact_person} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.contact_person?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="customer-email">
                                    <Form.Label>Adresse e-mail</Form.Label>
                                    <Form.Control type="email" name="email" placeholder="contact@entreprise.ma" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.email} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.email?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="customer-phone">
                                    <Form.Label>Téléphone</Form.Label>
                                    <Form.Control type="tel" name="phone" placeholder="06XXXXXXXX" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.phone} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.phone?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12}>
                                <Form.Group controlId="customer-address">
                                    <Form.Label>Adresse</Form.Label>
                                    <Form.Control as="textarea" rows={3} name="address" placeholder="Adresse complète de l'entreprise" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.address} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.address?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 animate-fade-in">
                    <small className="text-slate-500">* Champ obligatoire</small>

                    <div className="flex-grow-1 d-flex flex-column flex-md-row gap-2 justify-content-end">
                        <Button variant="outline-secondary" disabled={loading} as={Link} to={paths.customers.index}>
                            Annuler
                        </Button>

                        <Button type="submit" disabled={loading || !isDirty} className="d-flex align-items-center gap-2">
                            {loading ? <Spinner animation="border" size="sm" /> : <Plus size={18} />}
                            {loading ? "Création en cours..." : "Créer le client"}
                        </Button>
                    </div>
                </div>
            </Form>
        </>
    )
}