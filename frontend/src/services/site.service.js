import axios from 'axios';
import AuthService from './auth.service';

const API_URL = 'http://localhost:8081/api/';

const getHeader = () => {
    const user = AuthService.getCurrentUser();
    if (user && user.token) {
        return { Authorization: 'Bearer ' + user.token };
    }
    return {};
};

const getAllCampuses = () => {
    return axios.get(API_URL + 'site/campuses', { headers: getHeader() });
};

const createCampus = (campus) => {
    return axios.post(API_URL + 'site/campuses', campus, { headers: getHeader() });
};

const addBuilding = (campusId, building) => {
    return axios.post(API_URL + `site/campuses/${campusId}/buildings`, building, { headers: getHeader() });
};

const addFloor = (buildingId, floor) => {
    return axios.post(API_URL + `site/buildings/${buildingId}/floors`, floor, { headers: getHeader() });
};

const getFloor = (floorId) => {
    return axios.get(API_URL + `site/floors/${floorId}`, { headers: getHeader() });
};

const uploadFloorPlan = (floorId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axios.post(API_URL + `upload/floor-plan/${floorId}`, formData, {
        headers: { ...getHeader(), 'Content-Type': 'multipart/form-data' }
    });
};

const previewImport = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axios.post(API_URL + 'import/preview', formData, {
        headers: { ...getHeader(), 'Content-Type': 'multipart/form-data' }
    });
};

const confirmImport = (floorId, spaces) => {
    return axios.post(API_URL + `import/confirm/${floorId}`, spaces, { headers: getHeader() });
};

const unifiedSubmit = (formData) => {
    return axios.post(API_URL + 'site/unified-submit', formData, {
        headers: { ...getHeader(), 'Content-Type': 'multipart/form-data' }
    });
};

const deleteCampus = (id) => {
    return axios.delete(API_URL + `site/campuses/${id}`, { headers: getHeader() });
};

const getStats = () => {
    return axios.get(API_URL + 'site/stats', { headers: getHeader() });
};

const getAllUsers = () => {
    return axios.get(API_URL + 'site/users', { headers: getHeader() });
};

const toggleUserStatus = (id) => {
    return axios.put(API_URL + `site/users/${id}/toggle`, {}, { headers: getHeader() });
};

const deleteUser = (id) => {
    return axios.delete(API_URL + `site/users/${id}`, { headers: getHeader() });
};

const assignCampus = (userId, campusId) => {
    return axios.post(API_URL + `site/users/${userId}/campuses/${campusId}`, {}, { headers: getHeader() });
};

const revokeCampus = (userId, campusId) => {
    return axios.delete(API_URL + `site/users/${userId}/campuses/${campusId}`, { headers: getHeader() });
};

const SiteService = {
    getAllCampuses,
    getStats,
    getAllUsers,
    toggleUserStatus,
    deleteUser,
    assignCampus,
    revokeCampus,
    createCampus,
    addBuilding,
    addFloor,
    getFloor,
    uploadFloorPlan,
    previewImport,
    confirmImport,
    unifiedSubmit,
    deleteCampus
};

export default SiteService;
