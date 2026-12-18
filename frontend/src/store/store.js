import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./auth/authSlice";
import customersSlice from './customers/customersSlice';

export const store = configureStore({
    reducer: { 
        auth: authSlice,
        customers: customersSlice
    }
});

