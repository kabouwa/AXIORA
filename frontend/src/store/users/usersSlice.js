import { serverErrorMessage } from "@/data/constants";
import {
    fetchUsers,
    fetchUser,
    createUser,
    updateUser,
    updateUserPassword,
    deleteUser
} from "@/store/users/usersThunk";
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    users: null,
    loading: false,
    errors: {}
};

const usersSlice = createSlice({
    name: "users",
    initialState,
    reducers: {
        clearUserErrors(state) {
            state.errors = {};
        },
        setUserErrors(state, action) {
            state.errors["errors"] = action.payload;
        },
        setUserError(state, action) {
            state.errors["message"] = action.payload;
        }
    },
    extraReducers: builder => {
        builder
            // Fetch Users
            .addCase(fetchUsers.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(fetchUsers.fulfilled, (state, action) => {
                state.loading = false;
                state.users = action.payload;
            })
            .addCase(fetchUsers.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Fetch User
            .addCase(fetchUser.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(fetchUser.fulfilled, state => {
                state.loading = false;
            })
            .addCase(fetchUser.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Create User
            .addCase(createUser.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(createUser.fulfilled, state => {
                state.loading = false;
                state.users = null;
            })
            .addCase(createUser.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Update User
            .addCase(updateUser.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(updateUser.fulfilled, state => {
                state.loading = false;
                state.users = null;
            })
            .addCase(updateUser.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Update User Password
            .addCase(updateUserPassword.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(updateUserPassword.fulfilled, state => {
                state.loading = false;
            })
            .addCase(updateUserPassword.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            })

            // Delete User
            .addCase(deleteUser.pending, state => {
                state.loading = true;
                state.errors = {};
            })
            .addCase(deleteUser.fulfilled, (state, action) => {
                state.loading = false;

                if (action.payload === true) {
                    state.users = null;
                }
            })
            .addCase(deleteUser.rejected, (state, action) => {
                state.loading = false;
                state.errors = action.payload ?? { message: serverErrorMessage };
            });
    }
});

export const { clearUserErrors, setUserErrors, setUserError } = usersSlice.actions;

export default usersSlice.reducer;