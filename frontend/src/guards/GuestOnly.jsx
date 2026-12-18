import { TOKEN_KEY } from "@/api/axios";
import { paths } from "@/app/routes/paths";
import { Navigate } from "react-router-dom";

export default function GuestOnly({ children }) {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? <Navigate to={paths.dashboard} replace /> : children;
}
