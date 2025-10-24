import express from 'express'
import { getAllUserDetails, addUser, updateUser, deleteUser } from './database.js';

const app = express();
const port = 3000;
app.use(express.json());


app.get('/users', async (req, res)=>{
    try{
        const userDetails = await getAllUserDetails();
        res.status(200).json({message: "Successfully fetched users", userDetails});
    } catch(err){
        console.error("Could not get user details", err);
        res.status(500).json({error: "Couldn't connect to DB"});
    }
});


app.post('/user', async(req, res)=>{
    const {email, name, age} = req.body;

    if (typeof email !== 'string' || typeof name !== 'string' || typeof age !== 'number') {
        return res.status(400).json({ error: "Invalid input types" });
    }

    try{
        await addUser(email, name, age);
        res.status(201).json({message: "User successfully added"})
    } catch(err){
        if (err.message === 'User already exists'){
            res.status(409).json({error: err.message}); 
        } else{
            console.error(err);
            res.status(500).json({error: "Couldn't connect to the DB"});
        }
    }
});


app.put('/user', async(req, res)=>{
    const {newEmail, newName, newAge, oldEmail} = req.body;

    if (typeof newEmail !== 'string' || typeof newName !== 'string' || typeof newAge !== 'number' || typeof oldEmail !== 'string') {
        return res.status(400).json({ error: "Invalid input types" });
    }

    try{
        await updateUser(newEmail, newName, newAge, oldEmail);
        res.status(200).json({message: "Details updated successfully"});

    } catch(err){

        if (err.message === 'User does not exist'){
            res.status(404).json({error: err.message});

        } else if (err.message === "New Email already exists"){
            res.status(409).json({error: err.message});

        } else{
            console.error(err);
            res.status(500).json({error: "Couldn't connect to DB"});
        }
    }
});


app.delete('/user', async(req, res)=>{
    const {email} = req.body;

    if (typeof email !== 'string'){
        return res.status(400).json({error: "Invalid Input Type"});
    }

    try{
        await deleteUser(email);
        res.status(204).end();

    } catch(err){

        if (err.message === 'User does not exist'){
            res.status(404).json({error: err.message});

        } else{
            console.error(err);
            res.status(500).json({error: "Couldn't connect to the DB"});
        }
    }
});


app.listen(port, ()=>{
    console.log(`Server running on  http://localhost:${port}`);
})