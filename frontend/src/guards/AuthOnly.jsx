import { TOKEN_KEY } from "@/api/axios";
import { paths } from "@/app/routes/paths";
import PublicLayout from "@/components/public/layouts/PublicLayout";
import LoadingScreen from "@/components/shared/LoadingScreen";
import TooManyRequestsScreen from "@/pages/errors/TooManyRequestsScreen";
import { isAuthenticatedSelector, userErrorsSelector } from "@/store/auth/authSelectors";
import { fetchAuthUser } from "@/store/auth/authThunks.";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function AuthOnly({ children }) {
    const [checking, setChecking] = useState(true);
    const dispatch = useDispatch();
    const isAuthenticated = useSelector(isAuthenticatedSelector);
    const errors = useSelector(userErrorsSelector);

    useEffect(() => {
        (() => {
            const token = localStorage.getItem(TOKEN_KEY);
    
            if (token && !isAuthenticated) {
                dispatch(fetchAuthUser())
                .finally(() => setChecking(false));
            }else{
                setChecking(false);
            }
        })();
    }, [isAuthenticated, dispatch]);

    if (checking) {
        return <LoadingScreen />
    }

    if (!checking && errors?.code === 'TOO_MANY_ATTEMPTS') {
        return <PublicLayout children={<TooManyRequestsScreen />} /> 
    }

    return isAuthenticated ? children : <Navigate to={paths.login} replace /> ;
}