const app = require("./src/app.js");
const port = process.env.port || 5000 ; 
app.listen(port , () =>{
    console.log(`shawty is running at ${port}`);
});