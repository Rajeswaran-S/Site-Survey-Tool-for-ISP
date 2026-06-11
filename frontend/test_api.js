const axios = require('axios');

async function testApi() {
    try {
        console.log("Logging in...");
        const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
            username: 'admin',
            password: 'admin123'
        });
        const token = loginRes.data.token;
        console.log("Got token.");

        console.log("Fetching templates...");
        const res = await axios.get('http://localhost:8080/api/checklists/templates', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("Success! Data:");
        console.log(JSON.stringify(res.data, null, 2));

    } catch (error) {
        console.error("API Error occurred:");
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", error.response.data);
        } else {
            console.error(error.message);
        }
    }
}

testApi();
