// generateHash.js
import bcrypt from 'bcryptjs';
const saltRounds = 10;
const password = 'sdf'; // Your desired password

bcrypt.hash(password, saltRounds)
    .then(hash => {
        console.log('Hashed password:', hash);
        // Copy this hash to your .env file
    })
    .catch(err => console.error(err));



//     POST http://localhost:5000/api/auth/login
// Content-Type: application/json

// {
//   "username": "admin",
//   "password": "admin123"
// }