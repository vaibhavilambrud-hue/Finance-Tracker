import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
    createCategoryApi,
    deleteCategoryApi,
    getCategoriesApi,
    updateCategoryApi,
} from "./categoryApi";

const getErrorMessage = (error, fallback) =>
    error.response?.data?.message || error.message || fallback;

const unwrapCategories = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.categories)) return response.categories;
    return [];
};

const unwrapCategory = (response) => response?.data || response?.category || response;

export const fetchCategories = createAsyncThunk(
    "category/fetchCategories",
    async (_, { rejectWithValue }) => {
        try {
            return unwrapCategories(await getCategoriesApi());
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Failed to fetch categories"));
        }
    },
);

export const addCategory = createAsyncThunk(
    "category/addCategory",
    async (categoryData, { rejectWithValue }) => {
        try {
            return unwrapCategory(await createCategoryApi(categoryData));
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Failed to create category"));
        }
    },
);

export const updateCategory = createAsyncThunk(
    "category/updateCategory",
    async (data, { rejectWithValue }) => {
        try {
            return unwrapCategory(await updateCategoryApi(data));
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Failed to update category"));
        }
    },
);

export const deleteCategory = createAsyncThunk(
    "category/deleteCategory",
    async (id, { rejectWithValue }) => {
        try {
            await deleteCategoryApi(id);
            return id;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Failed to delete category"));
        }
    },
);

const categorySlice = createSlice({
    name: "category",
    initialState: { categories: [], loading: false, error: null },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchCategories.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.loading = false;
                state.categories = action.payload;
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.categories = [];
            })
            .addCase(addCategory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addCategory.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload) state.categories.push(action.payload);
            })
            .addCase(addCategory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(updateCategory.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.categories.findIndex(
                    (category) => category._id === action.payload?._id,
                );
                if (index !== -1) state.categories[index] = action.payload;
            })
            .addCase(updateCategory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(deleteCategory.fulfilled, (state, action) => {
                state.loading = false;
                state.categories = state.categories.filter(
                    (category) => category._id !== action.payload,
                );
            })
            .addCase(deleteCategory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default categorySlice.reducer;
