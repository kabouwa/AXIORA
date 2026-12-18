import { fetchAuthUser, login, logout } from "./authThunks.";
import { createSlice } from "@reduxjs/toolkit";

const serverErrorMessage = "Une erreur est survenue de notre côté. Veuillez réessayer plus tard.";

const initialState = {
    user: null,
    loading: false,
    errors: {},
};

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        clearErrors(state) {
            state.errors = {};
        },
        setErrors(state, action) {
            state.errors["errors"] = action.payload;
        },
        setError(state, action) {
            state.errors["message"] = action.payload;
        }
    },

    extraReducers: builder => {
        builder
            // Login State
            .addCase(login.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Fetch authenticated user
            .addCase(fetchAuthUser.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(fetchAuthUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
            })
            .addCase(fetchAuthUser.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
                state.user = null;
            })

            // Logout
            .addCase(logout.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(logout.fulfilled, state => {
                state.loading = false;
                state.user = null;
                state.errors = {};
            })
            .addCase(logout.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            });
    }
});

export const { clearErrors, setErrors, setError } = authSlice.actions;

export default authSlice.reducer;