import { paths } from "@/app/routes/paths";
import { roles } from "@/data/constants";
import useForm from "@/hooks/useForm";
import { usersSelector } from "@/store/users/usersSelector";
import { clearUserErrors, setUserErrors } from "@/store/users/usersSlice";
import { createUser } from "@/store/users/usersThunk";
import { ArrowLeft, UserRound, ContactRound, ShieldCheck, Plus, CircleAlert, LockKeyhole, EyeOff, Eye } from "lucide-react";
import { useState } from "react";
import { Button, Card, Form, Row, Col, Alert, Spinner } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

export default function CreateUser() {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loading, errors } = useSelector(usersSelector);
    

    const { onChange, onSubmit, isDirty } = useForm({
        name: "",
        email: "",
        role: "",
        specialty: "",
        phone: "",
        password: "",
        password_confirmation: ""
    }, clearUserErrors);

    const validate = data => {
        const name = data.name.trim();

        const validated = {
            name: name.slice(0, 1).toUpperCase() + name.slice(1),
            email: data.email.trim(),
            role: data.role.trim(),
            specialty: data.specialty.trim(),
            phone: data.phone.trim(),
            password: data.password.trim(),
            password_confirmation: data.password_confirmation.trim(),
        };

        const validationErrors = {};

        const requiredFields = ["name", "email", "role", "password", "password_confirmation"];

        for (const key of requiredFields) {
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

        if (validated.role && !Object.values(roles).includes(validated.role)) {
            validationErrors.role = ["Le rôle sélectionné est invalide."];
        }

        if (validated.role === roles.consultant && !validated.specialty) {
            validationErrors.specialty = ["La spécialité est obligatoire pour un consultant."];
        }

        if (validated.password && validated.password.length < 8) {
            validationErrors.password = ["Le mot de passe doit contenir au moins 8 caractères."];
        }

        if (validated.password_confirmation && validated.password !== validated.password_confirmation) {
            validationErrors.password_confirmation = ["Les mots de passe ne correspondent pas."];
        }

        dispatch(setUserErrors(validationErrors));

        return Object.keys(validationErrors).length === 0 ? validated : null;
    };

    const handleCreateUser = async data => {
        const validated = validate(data);

        if (!validated) return;

        try {
            await dispatch(createUser(validated)).unwrap();

            sessionStorage.setItem("user_created", "1");
            navigate(paths.users.index);
        } catch (e) { e }
    };

    return (
        <>
            <title>Nouvel utilisateur | AXIORA</title>

            <div className="mb-4 animate-fade-in">
                <Button variant="link" className="text-slate-500 text-decoration-none p-0 mb-3 d-inline-flex gap-2" as={Link} to={paths.users.index}>
                    <ArrowLeft size={18} /> Retour aux utilisateurs
                </Button>

                <h2 className="fw-bold d-flex align-items-center gap-2">
                    <UserRound size={30} /> Nouvel utilisateur
                </h2>

                <p className="text-slate-500 mb-0">
                    Ajoutez un nouveau membre à l'équipe de votre cabinet.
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

            <Form onSubmit={onSubmit(handleCreateUser)} noValidate>
                <Card className="rounded-4 mb-4 animate-slide-up">
                    <Card.Body className="p-4">
                        <h5 className="fw-bold d-flex align-items-center gap-2">
                            <ContactRound size={22} className="text-primary" /> Informations personnelles
                        </h5>

                        <p className="text-slate-500 small">
                            Renseignez l'identité et les coordonnées du nouvel utilisateur.
                        </p>

                        <hr className="my-4" />

                        <Row className="g-4">
                            <Col xs={12}>
                                <Form.Group controlId="user-name">
                                    <Form.Label>Nom complet <span className="text-danger">*</span></Form.Label>
                                    <Form.Control name="name" placeholder="Nom et prénom" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.name} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.name?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-email">
                                    <Form.Label>Adresse e-mail <span className="text-danger">*</span></Form.Label>
                                    <Form.Control type="email" name="email" placeholder="utilisateur@exemple.ma" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.email} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.email?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-phone">
                                    <Form.Label>Téléphone</Form.Label>
                                    <Form.Control type="tel" name="phone" placeholder="06XXXXXXXX" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.phone} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.phone?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                <Card className="rounded-4 mb-4 animate-slide-up">
                    <Card.Body className="p-4">
                        <h5 className="fw-bold d-flex align-items-center gap-2">
                            <ShieldCheck size={22} className="text-primary" /> Rôle et informations professionnelles
                        </h5>

                        <p className="text-slate-500 small">
                            Définissez le rôle et le domaine d'expertise de l'utilisateur.
                        </p>

                        <hr className="my-4" />

                        <Row className="g-4">
                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-role">
                                    <Form.Label>Rôle <span className="text-danger">*</span></Form.Label>

                                    <Form.Select name="role" defaultValue="" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.role}>
                                        <option value="" disabled>Sélectionnez un rôle</option>
                                        <option value={roles.manager}>Manager</option>
                                        <option value={roles.consultant}>Consultant</option>
                                    </Form.Select>

                                    <Form.Control.Feedback type="invalid">{errors?.errors?.role?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-specialty">
                                    <Form.Label>Spécialité</Form.Label>
                                    <Form.Control name="specialty" placeholder="Ex. Finance, Informatique..." onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.specialty} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.specialty?.[0]}</Form.Control.Feedback>
                                    <Form.Text className="text-slate-500">Obligatoire pour les consultants.</Form.Text>
                                </Form.Group>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                <Card className="rounded-4 mb-4 animate-slide-up">
                    <Card.Body className="p-4">
                        <h5 className="fw-bold d-flex align-items-center gap-2">
                            <LockKeyhole size={22} className="text-primary" /> Sécurité du compte
                        </h5>

                        <p className="text-slate-500 small">
                            Définissez le mot de passe initial du nouvel utilisateur.
                        </p>

                        <hr className="my-4" />

                        <Row className="g-4">
                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-password">
                                    <Form.Label>Mot de passe <span className="text-danger">*</span></Form.Label>

                                    <div className="position-relative">
                                        <Form.Control type={showPassword ? "text" : "password"} name="password" placeholder="Mot de passe" autoComplete="new-password" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.password} style={{ paddingRight: "65px" }} />

                                        <button type="button" style={{ marginTop: "-2px" }} className="position-absolute top-50 end-0 translate-middle-y border-0 bg-transparent text-slate-500 me-4" onClick={() => setShowPassword(prev => !prev)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} disabled={loading}>
                                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>

                                    <Form.Control.Feedback type="invalid" className={errors?.errors?.password ? "d-block" : ""}>{errors?.errors?.password?.[0]}</Form.Control.Feedback>
                                    <Form.Text className="text-slate-500">Au moins 8 caractères.</Form.Text>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-password-confirmation">
                                    <Form.Label>Confirmation du mot de passe <span className="text-danger">*</span></Form.Label>

                                    <div className="position-relative">
                                        <Form.Control type={showPasswordConfirmation ? "text" : "password"} name="password_confirmation" placeholder="Confirmez le mot de passe" autoComplete="new-password" onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.password_confirmation} style={{ paddingRight: "65px" }} />

                                        <button type="button" style={{ marginTop: "-2px" }} className="position-absolute top-50 end-0 translate-middle-y border-0 bg-transparent text-slate-500 me-4" onClick={() => setShowPasswordConfirmation(prev => !prev)} aria-label={showPasswordConfirmation ? "Masquer le mot de passe" : "Afficher le mot de passe"} disabled={loading}>
                                            {showPasswordConfirmation ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>

                                    <Form.Control.Feedback type="invalid" className={errors?.errors?.password_confirmation ? "d-block" : ""}>{errors?.errors?.password_confirmation?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>

                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 animate-fade-in">
                    <small className="text-slate-500">* Champ obligatoire</small>

                    <div className="flex-grow-1 d-flex flex-column flex-md-row gap-2 justify-content-end">
                        <Button variant="outline-secondary" disabled={loading} as={Link} to={paths.users.index}>
                            Annuler
                        </Button>

                        <Button type="submit" disabled={loading || !isDirty} className="d-flex align-items-center gap-2">
                            {loading ? <Spinner animation="border" size="sm" /> : <Plus size={18} />}
                            {loading ? "Création en cours..." : "Créer l'utilisateur"}
                        </Button>
                    </div>
                </div>
            </Form>
        </>
    )
}