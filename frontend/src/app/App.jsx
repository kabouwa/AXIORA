import AppRoutes from "@/app/routes/AppRoutes"
import OfflineScreen from "@/components/shared/OfflineScreen"
import useOnline from "@/hooks/useOnline"
import { store } from "@/store/store"
import { Provider } from "react-redux"

export default function App() {
    const online = useOnline();

    if (!online) {
        return <OfflineScreen />
    }

    return (
        <Provider store={store}>
            <AppRoutes />
        </Provider>
    )
}