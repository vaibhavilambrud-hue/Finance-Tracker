import axios from "axios";

const API_URL = "http://localhost:3000/api/category";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
    },
});

const toFormData = ({ name, imageFile }) => {
    const formData = new FormData();
    formData.append("name", name);

    if (imageFile) {
        formData.append("image", imageFile);
    }

    return formData;
};

export const getCategoriesApi = async () => {
    const response = await axios.get(API_URL, getConfig());
    return response.data;
};

export const createCategoryApi = async (categoryData) => {
    const response = await axios.post(
        API_URL,
        toFormData(categoryData),
        getConfig(),
    );
    return response.data;
};

export const updateCategoryApi = async ({ id, categoryData }) => {
    const response = await axios.put(
        `${API_URL}/${id}`,
        toFormData(categoryData),
        getConfig(),
    );
    return response.data;
};

export const deleteCategoryApi = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`, getConfig());
    return response.data;
};
