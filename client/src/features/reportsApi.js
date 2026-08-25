import axios from "axios";

const API_URL = "http://localhost:3000/api/reports";

export const getReportApi = async (months) => {
    const response = await axios.get(API_URL, {
        params: { months },
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
    });

    return response.data?.data || response.data;
};
