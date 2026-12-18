import Forbidden from "@/pages/errors/Forbidden";
import { authUserSelector } from "@/store/auth/authSelectors";
import { useSelector } from "react-redux";

export default function RolePermission({ allowedRoles, children }) {
    const authenticatedUser = useSelector(authUserSelector);
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    return (authenticatedUser?.role && roles.includes(authenticatedUser?.role) ) 
        ? children 
        : <Forbidden />
}