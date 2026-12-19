import { Image, Nav, Offcanvas } from "react-bootstrap";
import { Link, NavLink } from "react-router-dom";
import { LayoutDashboard, Building2, BriefcaseBusiness, Users, ClipboardList, Clock, CircleUserRound, ArrowRight } from "lucide-react";
import { images } from "@/assets/images/images";
import { paths } from "@/app/routes/paths";
import "./navbar.css";
import { useSelector } from "react-redux";
import { authUserSelector } from "@/store/auth/authSelectors";

const links = [
    "GÉNÉRAL",
    { label: "Tableau de bord",   allowedRoles: ["manager", "consultant"], path: paths.dashboard,        Icon: LayoutDashboard },
    "GESTION",
    { label: "Clients",           allowedRoles: ["manager",], path: paths.customers.index,  Icon: Building2 },
    { label: "Missions",          allowedRoles: ["manager",], path: paths.missions,         Icon: BriefcaseBusiness },
    { label: "Consultants",       allowedRoles: ["manager",], path: paths.consultants,      Icon: Users },
    { label: "Affectations",      allowedRoles: ["manager", "consultant"], path: paths.assignments,      Icon: ClipboardList },
    { label: "Feuilles de temps", allowedRoles: ["manager", "consultant"], path: paths.timesheets,       Icon: Clock },
];

export default function AppNavbar({ sidebarOpened, onCloseSidebar }) {
    const closeOnPhone = () => innerWidth < 768 && onCloseSidebar();
    const user = useSelector(authUserSelector);

    return (
        <Offcanvas
            show={sidebarOpened}
            onHide={onCloseSidebar}
            responsive="lg"
            placement="start"
            className={`app-navbar p-0 ${!sidebarOpened ? "sidebar-closed" : ""}`}
        >
            <Offcanvas.Body className="d-flex flex-column">
                <div className="app-navbar-brand">
                    <Link to={paths.dashboard} onClick={closeOnPhone} className="d-flex align-items-center gap-2">
                        <Image src={images.logoSymbol} alt="AXIORA Logo" style={{ width: "30px" }} />
                        <h4 className="fw-bold m-0">AXIORA</h4>
                    </Link>
                    <small>Espace de gestion</small>
                </div>

                <Nav className="flex-column gap-1 flex-grow-1">
                    {
                        links.map(link => typeof link === "string"
                            ? <span className="app-navbar-label" key={link}>{link}</span>
                            : link.allowedRoles.includes(user?.role) 
                            ? (
                                <Nav.Link as={NavLink} to={link.path} key={link.label} onClick={closeOnPhone}>
                                    <link.Icon size={20} />
                                    {link.label}
                                </Nav.Link>
                            ) : null
                        )
                    }
                </Nav>

                <Nav.Link as={NavLink} to={paths.profile} onClick={closeOnPhone} className="mt-auto">
                    <CircleUserRound size={25} />
                    <div className="d-flex justify-content-between align-items-center w-100">
                        Profil <ArrowRight size={20} />
                    </div>
                </Nav.Link>
            </Offcanvas.Body>
        </Offcanvas>
    )
}