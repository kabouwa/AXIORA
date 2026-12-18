import Forbidden from "@/pages/errors/Forbidden";
import { authUserSelector } from "@/store/auth/authSelectors";
import { useSelector } from "react-redux";

export default function ManagerOnly({ children }) {
    const user = useSelector(authUserSelector);
    return user.role === 'manager' ? children : <Forbidden replace /> ;
}