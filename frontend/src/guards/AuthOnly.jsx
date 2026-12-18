import { TOKEN_KEY } from "@/api/axios";
import { paths } from "@/app/routes/paths";
import LoadingScreen from "@/components/shared/LoadingScreen";
import { isAuthenticatedSelector } from "@/store/auth/authSelectors";
import { fetchAuthUser } from "@/store/auth/authThunks.";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function AuthOnly({ children }) {
    const [checking, setChecking] = useState(true);
    const dispatch = useDispatch();
    const isAuthenticated = useSelector(isAuthenticatedSelector);
    
    useEffect(() => {
        const token = localStorage.getItem(TOKEN_KEY);

        if (token && !isAuthenticated) {
            dispatch(fetchAuthUser())
            .finally(() => setChecking(false));
        }else{
            setChecking(false);
        }
    }, [isAuthenticated, dispatch]);

    if (checking) {
        return <LoadingScreen />
    }

    return isAuthenticated ? children : <Navigate to={paths.login} replace /> ;
}