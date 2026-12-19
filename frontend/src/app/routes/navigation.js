import { LayoutDashboard, Building2, BriefcaseBusiness, Users, ClipboardList, Clock } from "lucide-react";
import { paths } from "./paths";

export const navigationLinks = [
    "GÉNÉRAL",
    { label: "Tableau de bord",   allowedRoles: ["manager", "consultant"], path: paths.dashboard,        Icon: LayoutDashboard },
    "ADMINISTRATION",
    { label: "Utilisateurs",      allowedRoles: ["manager"],                  path: paths.users.index,        Icon: Users },
    "GESTION",
    { label: "Clients",           allowedRoles: ["manager"],              path: paths.customers.index,  Icon: Building2 },
    { label: "Missions",          allowedRoles: ["manager"],              path: paths.missions.index,         Icon: BriefcaseBusiness },
    { label: "Affectations",      allowedRoles: ["manager", "consultant"], path: paths.assignments,      Icon: ClipboardList },
    { label: "Feuilles de temps", allowedRoles: ["manager", "consultant"], path: paths.timesheets,       Icon: Clock },
];