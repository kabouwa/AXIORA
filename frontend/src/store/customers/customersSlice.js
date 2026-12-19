import { serverErrorMessage } from "@/data/constants";
import { fetchCustomers, fetchCustomer, createCustomer, updateCustomer, deleteCustomer } from "@/store/customers/customersThunk";
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    customers: null,
    customer: null,
    loading: false,
    errors: {},
};

const customersSlice = createSlice({
    initialState,
    name: "customers",
    reducers: {
        clearCustomerErrors(state) {
            state.errors = {};
        },
        setCustomerErrors(state, action) {
            state.errors["errors"] = action.payload;
        },
        setCustomerError(state, action) {
            state.errors["message"] = action.payload;
        },
        clearCustomer(state) {
            state.customer = null;
        }
    },

    extraReducers: builder => {
        builder
            // Fetch customers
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

            // Fetch customer
            .addCase(fetchCustomer.pending, state => {
                state.loading = true;
                state.customer = null;
                state.errors = {};
            })
            .addCase(fetchCustomer.fulfilled, (state, action) => {
                state.loading = false;
                state.customer = action.payload;
            })
            .addCase(fetchCustomer.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Create customer
            .addCase(createCustomer.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(createCustomer.fulfilled, state => {
                state.loading = false;
                state.customers = null;
            })
            .addCase(createCustomer.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Update customer
            .addCase(updateCustomer.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(updateCustomer.fulfilled, state => {
                state.loading = false;
                state.customers = null;
            })
            .addCase(updateCustomer.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Delete customer
            .addCase(deleteCustomer.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(deleteCustomer.fulfilled, (state, action) => {
                state.loading = false;

                if (action.payload === true) {
                    state.customers = null;
                }
            })
            .addCase(deleteCustomer.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })
    }
});

export const { clearCustomerErrors, setCustomerErrors, setCustomerError, clearCustomer } = customersSlice.actions;

export default customersSlice.reducer;