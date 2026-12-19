import { paths } from "@/app/routes/paths";
import AppLayout from "@/components/app/layouts/AppLayout";
import PublicLayout from "@/components/public/layouts/PublicLayout";
import { roles } from "@/data/constants";
import AuthOnly from "@/guards/AuthOnly";
import GuestOnly from "@/guards/GuestOnly";
import RolePermission from "@/guards/RolePermission";
import CreateCustomer from "@/pages/customers/CreateCustomer";
import CustomersList from "@/pages/customers/CustomersList";
import UpdateCustomer from "@/pages/customers/UpdateCustomer";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/errors/NotFound";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import CreateMission from "@/pages/missions/CreateMission";
import MissionsList from "@/pages/missions/MissionsList";
import UpdateMission from "@/pages/missions/UpdateMission";
import Profile from "@/pages/Profile";
import CreateUser from "@/pages/users/CreateUser";
import UpdateUser from "@/pages/users/UpdateUser";
import UsersList from "@/pages/users/UsersList";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";


export default function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<AuthOnly children={<AppLayout />} /> }>
                    <Route path="/app" element={<Navigate to={paths.dashboard} replace />} />
                    <Route path={paths.dashboard} element={<Dashboard />} />
                    <Route path={paths.profile} element={<Profile />} />

                    {/* Users */}
                    <Route path={paths.users.index} element={<RolePermission allowedRoles={roles.manager} children={<UsersList />} /> } />
                    <Route path={paths.users.create} element={<RolePermission allowedRoles={roles.manager} children={<CreateUser />} /> } />
                    <Route path={paths.users.update()} element={<RolePermission allowedRoles={roles.manager} children={<UpdateUser />} /> } />
                    
                    {/* Customers */}
                    <Route path={paths.customers.index} element={<RolePermission allowedRoles={roles.manager} children={<CustomersList />} /> } />
                    <Route path={paths.customers.create} element={<RolePermission allowedRoles={roles.manager} children={<CreateCustomer />} /> } />
                    <Route path={paths.customers.update()} element={<RolePermission allowedRoles={roles.manager} children={<UpdateCustomer />} /> } />
                    
                    {/* Missions */}
                    <Route path={paths.missions.index} element={<RolePermission allowedRoles={roles.manager} children={<MissionsList />} /> } />
                    <Route path={paths.missions.create} element={<RolePermission allowedRoles={roles.manager} children={<CreateMission />} /> } />
                    <Route path={paths.missions.update()} element={<RolePermission allowedRoles={roles.manager} children={<UpdateMission />} /> } />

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