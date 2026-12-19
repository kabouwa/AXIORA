import { Container, Row, Col, Form, Alert } from "react-bootstrap";
import { ArrowRight, ArrowLeft, LockKeyhole, Lock, Mail, ShieldCheck, CircleAlert, Eye, EyeOff, CircleCheckBig } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { paths } from "@/app/routes/paths";
import useForm from "@/hooks/useForm";
import { useDispatch, useSelector } from "react-redux";
import { login } from "@/store/auth/authThunks.";
import { userErrorsSelector, userLoadingSelector } from "@/store/auth/authSelectors";
import { clearErrors, setErrors } from "@/store/auth/authSlice";
import { useEffect, useState } from "react";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const dispatch = useDispatch();
    const loading = useSelector(userLoadingSelector);
    const errors = useSelector(userErrorsSelector);
    const navigate = useNavigate();
    const { onChange, onSubmit }  = useForm({
        email: "",
        password: ""
    }, clearErrors);
    
    const validate = data => {
        const validationErrors = {};

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!data.email) {
            validationErrors.email = ["L'adresse e-mail est obligatoire."];
        } else if (!emailRegex.test(data.email)) {
            validationErrors.email = ["L'adresse e-mail est invalide."];
        }

        if (!data.password) {
            validationErrors.password = ["Le mot de passe est obligatoire."];
        } else if (data.password.length < 8) {
            validationErrors.password = ["Le mot de passe doit contenir au moins 8 caractères."];
        }

        dispatch(setErrors(validationErrors));

        return Object.keys(validationErrors).length === 0;
    };
    
    const handleForm = async data => {
        if (!validate(data)) return;

        try {
            await dispatch(login(data)).unwrap();
            navigate(paths.dashboard, { replace: true });
        } catch (error) { error }
    };
    
    const [showLogoutMessage, setShowLogoutMessage] = useState(() => Boolean(sessionStorage.getItem("logout")));

    useEffect(() => {
        if (showLogoutMessage) {
            sessionStorage.removeItem('logout');
        }

        const messageTimeOut = setTimeout(() => {
            setShowLogoutMessage(false);
        }, 5000);

        return () => clearTimeout(messageTimeOut)
    }, [showLogoutMessage]);

    return (
        <section className="py-5">
            <title>Connexion | AXIORA</title>
            <Container className="py-lg-5">
                <Row className="justify-content-center animate-slide-up">
                    <Col xs={12} sm={10} md={8} lg={5}>
                        <div className="bg-surface border rounded-4 shadow-sm p-4 p-lg-5">
                            <div className="text-center mb-4">
                                <LockKeyhole size={28} className="login-icon mx-auto mb-3" />
                                <h2 className="fw-bold">Bienvenue sur AXIORA</h2>
                                <p className="text-slate-500 mb-0">Connectez-vous pour accéder à votre espace de gestion.</p>
                            </div>

                            {showLogoutMessage && (
                                <div className="animate-expand-down">
                                    <Alert variant="success" className="d-flex align-items-start gap-2 rounded-3 mt-4 fade fw-semibold">
                                        <CircleCheckBig size={20} className="flex-shrink-0 mt-1" />
                                        Votre compte a été déconnecté avec succès.
                                    </Alert>
                                </div>
                            )}

                            <Form method="POST" action={paths.dashboard} noValidate 
                                onSubmit={onSubmit(handleForm)}>

                                <Form.Group className="mb-3" controlId="email">
                                    <Form.Label>Adresse e-mail</Form.Label>

                                    <div className="input-icon">
                                        <Mail size={18} />
                                        <Form.Control onChange={onChange} type="email" name="email" placeholder="nom@axiora.com" autoComplete="username" required isInvalid={!!errors?.errors?.email} />
                                    </div>

                                    <Form.Control.Feedback type="invalid" className={errors?.errors?.email ? "d-block" : ""}>
                                        {errors?.errors?.email?.[0]}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-4" controlId="password">
                                    <Form.Label>Mot de passe</Form.Label>

                                    <div className="input-icon">
                                        <Lock size={18} />
                                        <Form.Control onChange={onChange} type={showPassword ? "text" : "password"} name="password" placeholder="Votre mot de passe" autoComplete="current-password" required isInvalid={!!errors?.errors?.password} style={{ paddingRight: "65px" }} />

                                        <button type="button" className="input-action me-3" onClick={() => setShowPassword(prev => !prev)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>

                                    <Form.Control.Feedback type="invalid" className={errors?.errors?.password ? "d-block" : ""}>
                                        {errors?.errors?.password?.[0]}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <button type="submit" className="btn btn-primary w-100 justify-content-center" disabled={loading}>
                                    Se connecter <ArrowRight size={20} />
                                </button>
                            </Form>

                            {(errors?.message || typeof errors === 'string') && (
                                <div className="animate-expand-down">
                                    <Alert variant="danger" className="d-flex align-items-start gap-2 rounded-3 mt-4">
                                        <CircleAlert size={20} className="flex-shrink-0 mt-1" />
                                        <div>
                                            <div className="fw-semibold">Échec de la connexion</div>
                                            <small>{errors?.message ?? errors}</small>
                                        </div>
                                    </Alert>
                                </div>
                            )}

                            <div className="border-top mt-4 pt-4 d-flex align-items-center justify-content-center gap-2 text-slate-500 small">
                                <ShieldCheck size={18} className="flex-shrink-0" />
                                Accès réservé aux collaborateurs AXIORA
                            </div>
                        </div>

                        <Link to={paths.home} className="d-flex align-items-center justify-content-center gap-2 text-slate-500 text-decoration-none mt-4">
                            <ArrowLeft size={18} /> Retour à l'accueil
                        </Link>
                    </Col>
                </Row>
            </Container>
        </section>
    )
}