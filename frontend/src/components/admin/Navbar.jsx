import { paths } from "@/app/routes/paths";
import { authUserSelector } from "@/store/auth/authSelectors";
import { logout } from "@/store/auth/authThunks.";
import { Button } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";



export default function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector(authUserSelector);
    
    const handleLogoutClick = async () => {
        try{
            await dispatch(logout());
            navigate(paths.home + '?status=logged-out');
        }catch(error) { error }
    }

    return (
        <aside className="bg-dark text-white h-100" style={{ minHeight: '100vh', width: '300px' }}>
            
            <h1>Navbar</h1>

            <Button variant="danger" onClick={handleLogoutClick}>
                Déconnecter
            </Button>

            <h3 className="mt-2">User information :</h3>

            <ul>
                {
                 Object.keys(user).map(key => (
                    <li key={key}>{key} : {user[key]}</li>
                 ))
                }
            </ul>
        </aside>
    )
}