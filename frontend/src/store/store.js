import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { logout } from "./auth/authThunks.";
import authSlice from "./auth/authSlice";
import customersSlice from './customers/customersSlice';
import usersSlice from './users/usersSlice';

const appReducers = combineReducers({
    auth: authSlice,
    users: usersSlice,
    customers: customersSlice,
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

