import { Container, Navbar, Dropdown, Button, Spinner } from "react-bootstrap";
import { LogOut, User, PanelTopClose, PanelTopOpen } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { authUserSelector } from "@/store/auth/authSelectors";
import { logout } from "@/store/auth/authThunks.";
import { paths } from "@/app/routes/paths";
import Skeleton from "@/components/shared/Skeleton";
import UserAvatar from "@/components/shared/UserAvatar";

export default function AppHeader({ sidebarOpened = false, onToggleSidebar }) {
    const user = useSelector(authUserSelector);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            sessionStorage.setItem('logout', '1');
            await dispatch(logout()).unwrap();
            navigate(paths.login);
        } catch (error) {
            sessionStorage.removeItem('logout');
            console.error(error);
        }
    };

    return (
        <Navbar className="bg-blur border-bottom position-fixed z-3" style={{ minHeight: '70px', transition: 'width 0.3s', width: sidebarOpened & innerWidth > 980 ? 'calc(100% - 300px)'  :'100%'}}>
            <Container fluid className="px-3 px-lg-4">

                <div className="d-flex align-items-center gap-3">
                    <Button variant="light" className="p-2 rounded-3" onClick={onToggleSidebar} aria-label="Afficher le menu">
                        {sidebarOpened ? <PanelTopOpen size={22} style={{ rotate: '90deg'}} /> : <PanelTopClose size={22} style={{ rotate: '90deg'}} />}
                    </Button>

                    <span className="fw-bold d-md-inline">
                        Espace de gestion
                    </span>
                </div>

                <Dropdown align="end">
                    <Dropdown.Toggle variant="light" className="gap-3 py-2 px-3" >
                        <UserAvatar size={40} fontSize={20}>
                            {user ? user?.name?.charAt(0).toUpperCase() : <Spinner />}
                        </UserAvatar>
                            
                        <div className="text-start d-none d-sm-block">
                            <div className="fw-semibold">
                                {user ? user?.name : <Skeleton width="80px" />}
                            </div>
                            <small className="text-slate-500 text-capitalize">
                                {user ? user?.role : <Skeleton width="50px" />}
                            </small>
                        </div>
                    </Dropdown.Toggle>

                    <Dropdown.Menu>
                        <Dropdown.Item className="d-flex align-items-center gap-2" as={Link} to={paths.profile}>
                            <User size={18} />
                            Profil
                        </Dropdown.Item>
                        <Dropdown.Divider />
                        <Dropdown.Item onClick={handleLogout} className="text-danger d-flex align-items-center gap-2">
                            <LogOut size={18} />
                            Déconnexion
                        </Dropdown.Item>
                    </Dropdown.Menu>
                </Dropdown>

            </Container>
        </Navbar>
    )
}