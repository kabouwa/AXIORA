import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authSlice from "./auth/authSlice";
import customersSlice from './customers/customersSlice';
import { logout } from "@/store/auth/authThunks.";

const appReducers = combineReducers({
    auth: authSlice,
    customers: customersSlice
});

const  routeReducer = (state, action) => {
    if (logout.fulfilled.match(action)) {
        state = undefined;
    }

    return appReducers(state, action);
}

export const store = configureStore({
    reducer: routeReducer
});

