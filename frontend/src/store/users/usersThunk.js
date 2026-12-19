import api from "@/api/axios"
import { serverErrorMessage } from "@/data/constants";
import { createAsyncThunk } from "@reduxjs/toolkit"


export const fetchUsers = createAsyncThunk(
    "users/index",
    async (_, { rejectWithValue }) => {
        try{
            const response = await api.get('users');
            return response.data['data'];
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? { message: serverErrorMessage });
        }
    }
);

export const fetchUser = createAsyncThunk(
    "users/show",
    async (uuid, { rejectWithValue }) => {
        try {
            const response = await api.get(`users/${uuid}`);
            return response.data['data'];
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? { message: serverErrorMessage });
        }
    }
);

export const createUser = createAsyncThunk(
    "users/create",
    async (body, { rejectWithValue }) => {
        try {
            const response = await api.post('users', body);
            return response.data;
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? { message: serverErrorMessage });
        }
    }
);

export const updateUser = createAsyncThunk(
    "users/update",
    async ({uuid, body}, { rejectWithValue }) => {        
        try {
            const response = await api.put(`users/${uuid}`, body);
            return response.data;
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? { message: serverErrorMessage });
        }
    }
);

export const updateUserPassword = createAsyncThunk(
    "users/update/password",
    async ({uuid, body}, { rejectWithValue }) => {        
        try {
            const response = await api.patch(`users/${uuid}/password`, body);
            return response.data;
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? { message: serverErrorMessage });
        }
    }
);

export const deleteUser = createAsyncThunk(
    "users/delete",
    async (uuid, { rejectWithValue }) => {
        try {
            const response = await api.delete(`users/${uuid}`);
            return response.data.success;
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? { message: serverErrorMessage });
        }
    }
);