import api, { TOKEN_KEY } from "@/api/axios";
import { createAsyncThunk } from "@reduxjs/toolkit";


export const login = createAsyncThunk(
    "auth/login",
    async (body, { rejectWithValue }) => {
        try {
            const response = await api.post('auth/login', body);
            const data = response.data.data;
            localStorage.setItem(TOKEN_KEY, data.token);
            return data.user;
        }catch(error) {
            return rejectWithValue(error.response?.data)
        }
    }
);

export const fetchAuthUser = createAsyncThunk(
    "auth/user",
    async (__, { rejectWithValue }) => {
        try {
            const response = await api.get('auth/user');
            return response.data.data;
        }catch(error) {
            const data = error.response?.data;

            if (data?.code === "AUTH_REQUIRED") {
                localStorage.removeItem(TOKEN_KEY);
            }

            if (error.response?.status === 401) {
                localStorage.removeItem(TOKEN_KEY);
            }
            
            return rejectWithValue(error.response?.data)
        }
    }
);

export const logout = createAsyncThunk(
    "auth/logout",
    async (__, { rejectWithValue }) => {
        try {
            const response = await api.post('auth/logout');
            localStorage.removeItem(TOKEN_KEY);
            return response.data;
        }catch(error){
            return rejectWithValue(error.response?.data)
        }
    }
);