import { paths } from "@/app/routes/paths";
import AppLayout from "@/components/app/layouts/AppLayout";
import PublicLayout from "@/components/public/layouts/PublicLayout";
import AuthOnly from "@/guards/AuthOnly";
import GuestOnly from "@/guards/GuestOnly";
import RolePermission from "@/guards/RolePermission";
import CustomersList from "@/pages/customers/CustomersList";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/errors/NotFound";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Profile from "@/pages/Profile";
import { BrowserRouter, Route, Routes } from "react-router-dom";


export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<AuthOnly children={<AppLayout />} /> }>
                    <Route path={paths.dashboard} element={<Dashboard />} />
                    <Route path={paths.profile} element={<Profile />} />
                    
                    {/* Customers */}
                    <Route path={paths.customers.index} element={<RolePermission allowedRoles="manager" children={<CustomersList />} /> } />

                    <Route path="/app/*" element={<NotFound />} />
                </Route>

                <Route element={<PublicLayout />}>
                    <Route path={paths.home} element={<Home />} />
                    <Route path={paths.login} element={ <GuestOnly children={<Login />} />} />

                    <Route path="*" element={<NotFound />} />
                </Route>

            </Routes>
        </BrowserRouter>
    )
}