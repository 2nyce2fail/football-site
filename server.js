const express = require('express');
const cors = require('cors');

const app = express();

// This tells the proxy to accept requests from your frontend
app.use(cors()); 

// Create a route for your frontend to call
app.get('/api/teams', async (req, res) => {
    try {
        // The server makes the request to ESPN (bypassing browser CORS)
        const response = await fetch('https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams');
        
        if (!response.ok) {
            throw new Error(`ESPN API responded with status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Send the data back to your frontend
        res.json(data);
        
    } catch (error) {
        console.error("Proxy Error:", error);
        res.status(500).json({ error: "Failed to fetch data from ESPN" });
    }
});

app.get('/api/standings', async(req,res) => {
    try{
        const response = await fetch('https://site.api.espn.com/apis/v2/sports/football/nfl/standings');

        if(!response.ok) {
            throw new Error(`ESPN API error: ${response.status}`);
        }

        const data = await response.json();
        res.json(data);

    } catch(error){ 
        console.error("Standings Proxy Error: ", error);
        res.status(500).json({error: "Failed to fetch league standings"});
    }
});

// Start the server on port 3001
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Proxy server is running securely at http://localhost:${PORT}`);
});