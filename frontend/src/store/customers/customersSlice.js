import { serverErrorMessage } from "@/data/constants";
import { fetchCustomers } from "@/store/customers/customersThunk";
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    customers: null,
    loading: false,
    errors: {},
}

const customersSlice = createSlice({
    initialState,
    name: 'customers',
    reducers: {},

    extraReducers: builder => {
        builder
            .addCase(fetchCustomers.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(fetchCustomers.fulfilled, (state, action) => {
                state.loading = false;
                state.customers = action.payload;
            })
            .addCase(fetchCustomers.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })
    }
});

export default customersSlice.reducer;
export const { resetCustomers } = customersSlice.actions;