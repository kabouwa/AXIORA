import { paths } from "@/app/routes/paths";
import { roles } from "@/data/constants";
import LoadingScreen from "@/components/shared/LoadingScreen";
import useForm from "@/hooks/useForm";
import NotFound from "@/pages/errors/NotFound";
import TooManyRequestsScreen from "@/pages/errors/TooManyRequestsScreen";
import { usersSelector } from "@/store/users/usersSelector";
import { clearUserErrors, setUserErrors } from "@/store/users/usersSlice";
import { fetchUser, updateUser, updateUserPassword } from "@/store/users/usersThunk";
import { ArrowLeft, UserRound, ContactRound, CircleAlert, Save, LockKeyhole, KeyRound, Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Card, Form, Row, Col, Alert, Spinner } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function UpdateUser() {
    const { uuid } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, errors } = useSelector(usersSelector);

    const [user, setUser] = useState(null);
    const [fetching, setFetching] = useState(true);

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    const [activeForm, setActiveForm] = useState('information');
    const { setForm, onChange, onSubmit, isDirty } = useForm({
        name: "",
        email: "",
        role: "",
        specialty: "",
        phone: ""
    }, clearUserErrors);

    const passwordForm = useForm({
        current_password: "",
        password: "",
        password_confirmation: ""
    }, clearUserErrors);

    const setPasswordForm = passwordForm.setForm;

    useEffect(() => {
        const fetchData = async () => {
            setFetching(true);
            setUser(null);

            setShowCurrentPassword(false);
            setShowPassword(false);
            setShowPasswordConfirmation(false);

            setActiveForm('information')
            setPasswordForm({
                current_password: "",
                password: "",
                password_confirmation: ""
            });

            try {
                const data = await dispatch(fetchUser(uuid)).unwrap();

                setForm({
                    name: data.name ?? "",
                    email: data.email ?? "",
                    role: data.role ?? "",
                    specialty: data.specialty ?? "",
                    phone: data.phone ?? ""
                });

                setUser(data);
            } catch (e) { e } finally {
                setFetching(false);
            }
        };

        fetchData();
    }, [uuid, dispatch, setForm, setPasswordForm]);

    const validate = data => {
        const name = data.name.trim();

        const validated = {
            name: name.slice(0, 1).toUpperCase() + name.slice(1),
            email: data.email.trim(),
            role: data.role.trim(),
            specialty: data.specialty.trim(),
            phone: data.phone.trim()
        };

        const validationErrors = {};

        const requiredFields = ["name", "email", "role"];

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

        dispatch(setUserErrors(validationErrors));

        return Object.keys(validationErrors).length === 0 ? validated : null;
    };

    const validatePassword = data => {
        const validated = {
            current_password: data.current_password.trim(),
            password: data.password.trim(),
            password_confirmation: data.password_confirmation.trim()
        };

        const validationErrors = {};

        for (const key of Object.keys(validated)) {
            if (validated[key].length === 0) {
                validationErrors[key] = ["Ce champ est obligatoire."];
            }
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

    const handleUpdateUser = async data => {
        setActiveForm('information');
        const validated = validate(data);

        if (!validated) return;

        try {
            await dispatch(updateUser({ uuid, body: validated })).unwrap();
            sessionStorage.setItem("user_updated", "1");
            navigate(paths.users.index);
        } catch (e) { e }
    };

    const handleUpdatePassword = async data => {
        setActiveForm('password');
        const validated = validatePassword(data);
        if (!validated) return;
        try {
            await dispatch(updateUserPassword({ uuid, body: validated })).unwrap();
            sessionStorage.setItem("user_password_updated", "1");
            navigate(paths.users.index);
        } catch (e) { e }
    };

    if (fetching) {
        return <LoadingScreen />
    }

    if (user === null) {
        if (errors?.code === "TOO_MANY_ATTEMPTS") {
            return <TooManyRequestsScreen />
        }

        if (errors?.code === "NOT_FOUND") {
            return <NotFound toDashboard />
        }

        return (
            <Alert variant="danger">
                {errors?.message ?? "Impossible de charger l'utilisateur."}
            </Alert>
        )
    }

    return (
        <>
            <title>Modifier l'utilisateur | AXIORA</title>

            <div className="mb-4 animate-fade-in">
                <Button variant="link" className="text-slate-500 text-decoration-none p-0 mb-3 d-inline-flex gap-2" as={Link} to={paths.users.index}>
                    <ArrowLeft size={18} /> Retour aux utilisateurs
                </Button>

                <h2 className="fw-bold d-flex align-items-center gap-2">
                    <UserRound size={30} /> Modifier l'utilisateur
                </h2>

                <p className="text-slate-500 mb-0">
                    Gérez les informations et la sécurité du compte utilisateur.
                </p>
            </div>
            <Form onSubmit={onSubmit(handleUpdateUser)} noValidate>
                <Card className="rounded-4 mb-4 animate-slide-up">
                    <Card.Body className="p-4">
                        <h5 className="fw-bold d-flex align-items-center gap-2">
                            <ContactRound size={22} className="text-primary" /> Informations de l'utilisateur
                        </h5>

                        <p className="text-slate-500 small">
                            Modifiez les informations personnelles et professionnelles.
                        </p>

                        <hr className="my-4" />

                        { activeForm === 'information' && errors?.message && (
                            <div className="animate-slide-down">
                                <Alert variant="danger" className="d-flex align-items-start gap-2">
                                    <CircleAlert size={22} className="flex-shrink-0" />
                                    <span>{errors.message}</span>
                                </Alert>
                            </div>
                        )}

                        <Row className="g-4">
                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-name">
                                    <Form.Label>Nom complet <span className="text-danger">*</span></Form.Label>
                                    <Form.Control name="name" placeholder="Nom et prénom" defaultValue={user?.name} onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.name} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.name?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-phone">
                                    <Form.Label>Téléphone</Form.Label>
                                    <Form.Control type="tel" name="phone" placeholder="06XXXXXXXX" defaultValue={user?.phone ?? ""} onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.phone} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.phone?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12}>
                                <Form.Group controlId="user-email">
                                    <Form.Label>Adresse e-mail <span className="text-danger">*</span></Form.Label>
                                    <Form.Control type="email" name="email" placeholder="utilisateur@exemple.ma" defaultValue={user?.email} onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.email} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.email?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-role">
                                    <Form.Label>Rôle <span className="text-danger">*</span></Form.Label>

                                    <Form.Select name="role" defaultValue={user?.role} onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.role}>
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
                                    <Form.Control name="specialty" placeholder="Ex. Finance, Informatique..." defaultValue={user?.specialty ?? ""} onChange={onChange} disabled={loading} isInvalid={!!errors?.errors?.specialty} />
                                    <Form.Control.Feedback type="invalid">{errors?.errors?.specialty?.[0]}</Form.Control.Feedback>
                                    <Form.Text className="text-slate-500">Obligatoire pour les consultants.</Form.Text>
                                </Form.Group>
                            </Col>
                        </Row>

                        <hr className="my-4" />

                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                            <small className="text-slate-500">* Champ obligatoire</small>

                            <Button type="submit" disabled={loading || !isDirty} className="d-flex align-items-center justify-content-center gap-2">
                                {loading ? <Spinner animation="border" size="sm" /> : <Save size={18} />}
                                {loading ? "Modification en cours..." : "Enregistrer les modifications"}
                            </Button>
                        </div>
                    </Card.Body>
                </Card>
            </Form>

            <Form onSubmit={passwordForm.onSubmit(handleUpdatePassword)} noValidate>
                <Card className="rounded-4 mb-4 animate-slide-up">
                    <Card.Body className="p-4">
                        <h5 className="fw-bold d-flex align-items-center gap-2">
                            <LockKeyhole size={22} className="text-primary" /> Sécurité du compte
                        </h5>

                        <p className="text-slate-500 small">
                            Définissez un nouveau mot de passe pour cet utilisateur.
                        </p>

                        <hr className="my-4" />

                        { activeForm === 'password' && errors?.message && (
                            <div className="animate-slide-down">
                                <Alert variant="danger" className="d-flex align-items-start gap-2">
                                    <CircleAlert size={22} className="flex-shrink-0" />
                                    <span>{errors.message}</span>
                                </Alert>
                            </div>
                        )}

                        <Row className="g-4">
                            <Col xs={12}>
                                <Form.Group controlId="user-current-password">
                                    <Form.Label>Votre mot de passe actuel <span className="text-danger">*</span></Form.Label>

                                    <div className="position-relative">
                                        <Form.Control type={showCurrentPassword ? "text" : "password"} name="current_password" placeholder="Saisissez votre mot de passe actuel" autoComplete="current-password" onChange={passwordForm.onChange} disabled={loading} isInvalid={!!errors?.errors?.current_password} style={{ paddingRight: "65px" }} />

                                        <button type="button" className="position-absolute top-50 end-0 translate-middle-y border-0 bg-transparent text-slate-500 me-4" style={{ marginTop: "-2px" }} onClick={() => setShowCurrentPassword(prev => !prev)} disabled={loading} aria-label={showCurrentPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                                            {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>

                                    <Form.Control.Feedback type="invalid" className={errors?.errors?.current_password ? "d-block" : ""}>{errors?.errors?.current_password?.[0]}</Form.Control.Feedback>

                                    <Form.Text className="text-slate-500">
                                        Confirmez votre identité pour autoriser cette modification.
                                    </Form.Text>
                                </Form.Group>
                            </Col>

                            <Col xs={12} md={6}>
                                <Form.Group controlId="user-password">
                                    <Form.Label>Nouveau mot de passe <span className="text-danger">*</span></Form.Label>

                                    <div className="position-relative">
                                        <Form.Control type={showPassword ? "text" : "password"} name="password" placeholder="Nouveau mot de passe" autoComplete="new-password" onChange={passwordForm.onChange} disabled={loading} isInvalid={!!errors?.errors?.password} style={{ paddingRight: "65px" }} />

                                        <button type="button" className="position-absolute top-50 end-0 translate-middle-y border-0 bg-transparent text-slate-500 me-4" style={{ marginTop: "-2px" }} onClick={() => setShowPassword(prev => !prev)} disabled={loading} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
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
                                        <Form.Control type={showPasswordConfirmation ? "text" : "password"} name="password_confirmation" placeholder="Confirmez le mot de passe" autoComplete="new-password" onChange={passwordForm.onChange} disabled={loading} isInvalid={!!errors?.errors?.password_confirmation} style={{ paddingRight: "65px" }} />

                                        <button type="button" className="position-absolute top-50 end-0 translate-middle-y border-0 bg-transparent text-slate-500 me-4" style={{ marginTop: "-2px" }} onClick={() => setShowPasswordConfirmation(prev => !prev)} disabled={loading} aria-label={showPasswordConfirmation ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                                            {showPasswordConfirmation ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>

                                    <Form.Control.Feedback type="invalid" className={errors?.errors?.password_confirmation ? "d-block" : ""}>{errors?.errors?.password_confirmation?.[0]}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <hr className="my-4" />

                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                            <small className="text-slate-500">* Champ obligatoire</small>

                            <Button type="submit" disabled={loading} className="d-flex align-items-center justify-content-center gap-2">
                                {loading ? <Spinner animation="border" size="sm" /> : <KeyRound size={18} />}
                                {loading ? "Modification en cours..." : "Mettre à jour le mot de passe"}
                            </Button>
                        </div>
                    </Card.Body>
                </Card>
            </Form>
        </>
    )
}