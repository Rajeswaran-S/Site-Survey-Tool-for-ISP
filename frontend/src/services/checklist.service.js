import axios from 'axios';
import AuthService from './auth.service';

const API_URL = 'http://localhost:8081/api/checklists/';

// Add auth header to requests
const authHeader = () => {
    const user = AuthService.getCurrentUser();
    if (user && user.token) {
        return { Authorization: 'Bearer ' + user.token };
    } else {
        return {};
    }
};

const getAllTemplates = () => {
    return axios.get(API_URL + 'templates', { headers: authHeader() });
};

const getTemplateById = (id) => {
    return axios.get(API_URL + 'templates/' + id, { headers: authHeader() });
};

const createTemplate = (templateData) => {
    return axios.post(API_URL + 'templates', templateData, { headers: authHeader() });
};

const saveResponse = (responseData, campusId = null) => {
    return axios.post(API_URL + 'responses' + (campusId ? `?campusId=${campusId}` : ''), responseData, { headers: authHeader() });
};

const getResponses = (campusId = null) => {
    return axios.get(API_URL + 'responses' + (campusId ? `?campusId=${campusId}` : ''), { headers: authHeader() });
};

const deleteTemplate = (id) => {
    return axios.delete(API_URL + 'templates/' + id, { headers: authHeader() });
};

const deleteResponse = (id) => {
    return axios.delete(API_URL + 'responses/' + id, { headers: authHeader() });
};

const getChecklistStats = () => {
    return axios.get(API_URL + 'stats', { headers: authHeader() });
};

const downloadChecklistPdf = (id) => {
    return axios.get('http://localhost:8081/api/reports/checklists/' + id + '/pdf', { 
        headers: authHeader(),
        responseType: 'blob'
    });
};

const ChecklistService = {
    getAllTemplates,
    getTemplateById,
    createTemplate,
    deleteTemplate,
    saveResponse,
    getResponses,
    deleteResponse,
    getChecklistStats,
    downloadChecklistPdf
};

export default ChecklistService;
