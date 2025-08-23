import app from './app.js';
import config from './config/env.js';

app.listen(5001, () => {
    console.log(`Server running on port 5001`);
});