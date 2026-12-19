import { usersSelector } from "@/store/users/usersSelector";
import { deleteUser, fetchUsers } from "@/store/users/usersThunk";
import { Users, Plus, Search, Eye, Pencil, Trash2, CircleAlert, RefreshCw, CircleCheckBig } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button, Card, Form, Table, Spinner, Alert, Dropdown, Badge } from "react-bootstrap";
import { Link, useSearchParams } from "react-router-dom";
import { formatPhone } from "@/utils/phone";
import { paths } from "@/app/routes/paths";
import UserDetailsDialog from "@/components/app/users/UserDetailsDialog";
import UserAvatar from "@/components/shared/UserAvatar";
import DeleteDialog from "@/components/shared/dialogs/DeleteDialog";
import { useSuccessMessages } from "@/hooks/useSuccessMessages";
import { authUserSelector } from "@/store/auth/authSelectors";

export default function UsersList() {
    const authUser = useSelector(authUserSelector);
    const [userToDelete, setUserToDelete] = useState(null);
    const [showUser, setShowUser] = useState(null);

    const dispatch = useDispatch();
    const { users: originalUsersList, loading, errors } = useSelector(usersSelector);

    useEffect(() => {
        if (originalUsersList === null) {
            dispatch(fetchUsers());
        }
    }, [dispatch, originalUsersList]);

    const [searchParams, setSearchParams] = useSearchParams();

    const search = searchParams.get("search") || "";
    const roleFilter = searchParams.get("role") || "";
    const specialtyFilter = searchParams.get("specialty") || "";

    const setFilter = (key, value) => {
        setSearchParams(params => {
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }

            return params;
        }, { replace: true });
    };

    const roles = {
        manager: "Manager",
        consultant: "Consultant"
    };

    const users = originalUsersList?.filter(({ name, email, phone, role, specialty }) => {
        const q = search.trim().toLowerCase();

        const matchesSearch =
            !q ||
            name?.toLowerCase().includes(q) ||
            email?.toLowerCase().includes(q) ||
            phone?.includes(q) ||
            specialty?.toLowerCase().includes(q);

        const matchesRole = !roleFilter || role === roleFilter;
        const matchesSpecialty = !specialtyFilter || specialty === specialtyFilter;

        return matchesSearch && matchesRole && matchesSpecialty;
    }) ?? null;

    const specialties = !originalUsersList ? [] : [
        ...new Set(
            originalUsersList
                .map(({ specialty }) => specialty)
                .filter(Boolean)
        )
    ];

    const { successMessages, hideSuccessMessage, showSuccessMessage } = useSuccessMessages({
        created: {
            show: sessionStorage.getItem("user_created") === "1",
            label: "L'utilisateur a été créé avec succès."
        },
        updated: {
            show: sessionStorage.getItem("user_updated") === "1",
            label: "L'utilisateur a été modifié avec succès."
        },
        pswdUpdated: {
            show: sessionStorage.getItem("user_password_updated") === "1",
            label: "Le mot de pass de l'utilisateur a été modifié avec succès."
        },
        deleted: {
            show: false,
            label: "L'utilisateur a été supprimé avec succès."
        },
        passwordUpdated: {
            show: false,
            label: "Le mot de passe a été modifié avec succès."
        }
    });

    useEffect(() => {
        sessionStorage.removeItem("user_created");
        sessionStorage.removeItem("user_updated");
        sessionStorage.removeItem("user_password_updated");
    }, []);

    const handleDeleteUser = async () => {
        if (!userToDelete?.uuid) return;
        try {
            await dispatch(deleteUser(userToDelete.uuid)).unwrap();
            showSuccessMessage('deleted');
        } catch (e) { e }finally {
            setUserToDelete(null)
        }
    };

    return (
        <>
            <title>Utilisateurs | AXIORA</title>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 animate-fade-in">
                <div>
                    <h2 className="fw-bold d-flex align-items-center gap-2">
                        <Users size={30} /> Gestion des utilisateurs
                    </h2>

                    <p className="text-slate-500 mb-0">
                        Consultez et gérez les utilisateurs de votre cabinet.
                    </p>
                </div>

                <Button className="d-flex align-items-center gap-2" as={Link} to={paths.users.create}>
                    <Plus size={20} /> Nouvel utilisateur
                </Button>
            </div>

            {errors?.message && !loading && (
                <div className="animate-expand-down">
                    <div>
                        <Alert variant="danger" className="d-flex flex-wrap align-items-center justify-content-between gap-3" dismissible={users !== null}>
                            <div className="d-flex align-items-center gap-2">
                                <CircleAlert size={22} className="flex-shrink-0" />
                                <span>{errors.message}</span>
                            </div>

                            {users === null && (
                                <Button variant="outline-danger" size="sm" className="d-flex align-items-center gap-2" onClick={() => dispatch(fetchUsers())}>
                                    <RefreshCw size={16} /> Réessayer
                                </Button>
                            )}
                        </Alert>
                    </div>
                </div>
            )}

            {Object.entries(successMessages).map(([key, alert]) => alert.show ? (
                <div className="animate-expand-down" key={key}>
                    <Alert variant="success" className="d-flex align-items-start gap-2 rounded-3 fade fw-semibold" dismissible onClose={() => hideSuccessMessage(key)}>
                        <CircleCheckBig size={20} className="flex-shrink-0 mt-1" />
                        {alert.label}
                    </Alert>
                </div>
            ) : null)}

            <Card className="rounded-4 animate-slide-up">
                <Card.Body>
                    <div className="d-flex flex-column flex-md-row gap-2 align-items-stretch">
                        <div className="input-icon flex-grow-1 w-100">
                            <Search size={20} />

                            <Form.Control placeholder="Rechercher un utilisateur..." disabled={loading || originalUsersList === null} value={search} onChange={e => setFilter("search", e.target.value)} />
                        </div>

                        <Dropdown>
                            <Dropdown.Toggle variant="primary" className="h-100 w-100" disabled={loading || originalUsersList === null}>
                                {roles[roleFilter] || "Tous les rôles"}
                            </Dropdown.Toggle>

                            <Dropdown.Menu>
                                {Object.entries(roles).map(([role, label]) => (
                                    <Dropdown.Item key={role} active={role === roleFilter} onClick={() => setFilter("role", role)}>
                                        {label}
                                    </Dropdown.Item>
                                ))}

                                <Dropdown.Divider />

                                <Dropdown.Item className="text-primary" onClick={() => setFilter("role", "")}>
                                    Tous les rôles
                                </Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>

                        <Dropdown>
                            <Dropdown.Toggle variant="primary" className="h-100 w-100" disabled={loading || originalUsersList === null}>
                                {specialtyFilter || "Spécialités"}
                            </Dropdown.Toggle>

                            <Dropdown.Menu>
                                {specialties.map(specialty => (
                                    <Dropdown.Item key={specialty} active={specialty === specialtyFilter} onClick={() => setFilter("specialty", specialty)}>
                                        {specialty}
                                    </Dropdown.Item>
                                ))}

                                <Dropdown.Divider />

                                <Dropdown.Item className="text-primary" onClick={() => setFilter("specialty", "")}>
                                    Toutes les spécialités
                                </Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>

                    {users !== null && (
                        <p className="text-slate-500 my-2">
                            {users.length} {users.length === 1 ? "utilisateur trouvé" : "utilisateurs trouvés"}
                        </p>
                    )}

                    <Table responsive hover className="align-middle mb-0 rounded-4 overflow-hidden">
                        <thead>
                            <tr>
                                <th style={{ minWidth: "240px" }}>Utilisateur</th>
                                <th style={{ minWidth: "200px" }}>Téléphone</th>
                                <th>Rôle</th>
                                <th style={{ minWidth: "250px" }}>Spécialité</th>
                                <th className="text-end">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading || (users === null && !errors?.message) ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-5">
                                        <Spinner animation="border" variant="primary" role="status" />

                                        <p className="text-slate-500 mt-3 mb-0">
                                            Chargement des utilisateurs...
                                        </p>
                                    </td>
                                </tr>
                            ) : errors?.message && users === null ? (
                                <tr>
                                    <td colSpan={5} className="text-center text-slate-500 py-5">
                                        Impossible de charger les utilisateurs.
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center text-slate-500 py-5">
                                        <Users size={35} className="mb-3" />

                                        <p className="mb-0">
                                            Aucun utilisateur trouvé.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                users.map(user => (
                                    <tr key={user.uuid}>
                                        <td>
                                            <div className="d-flex align-items-center gap-3">
                                                <UserAvatar size={42}>
                                                    {user.name?.charAt(0).toUpperCase() || "?"}
                                                </UserAvatar>
                                                <div>
                                                    <div className="fw-semibold">
                                                        {user.name}
                                                        {user.uuid === authUser?.uuid && <Badge className="ms-2 bg-success">Vous</Badge>}
                                                    </div>
                                                    <a href={`mailto:${user.email}`} className="text-slate-500 small text-decoration-none hover-text-primary">
                                                        {user.email}
                                                    </a>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            {user.phone 
                                            ? <a href={`tel:${user.phone}`} className="hover-text-primary">{formatPhone(user.phone)}</a>
                                            : <span className="text-slate-400">—</span>}
                                        </td>

                                        <td>
                                            <Badge bg={user.role === "manager" ? "primary" : "info"} className="rounded-pill px-3 py-2 fw-medium">
                                                {roles[user.role] || user.role}
                                            </Badge>
                                        </td>

                                        <td>{user.specialty || "—"}</td>

                                        <td>
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button variant="outline-primary" size="sm" aria-label="Consulter" title="Consulter" onClick={() => setShowUser(user)}>
                                                    <Eye size={16} />
                                                </Button>

                                                <Button variant="outline-secondary" size="sm" aria-label="Modifier" title="Modifier" as={Link} to={paths.users.update(user.uuid)}>
                                                    <Pencil size={16} />
                                                </Button>

                                                <Button variant="outline-danger" size="sm" aria-label="Supprimer" title="Supprimer" onClick={() => setUserToDelete(user)}>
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

            

            <UserDetailsDialog user={showUser} onClose={() => setShowUser(null)} />

            {/* <DeleteUserDialog user={deleteUser} onClose={() => setDeleteUser(null)} onSuccess={() => showSuccessMessage("deleted")} /> */}
            <DeleteDialog show={!!userToDelete?.uuid} 
                title="Supprimer un utilisateur"
                message={(<>Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{userToDelete?.name}</strong></>)} 
                loading={loading}
                onClose={() => setUserToDelete(null)}
                onConfirm={handleDeleteUser}

            />
        </>
    )
}