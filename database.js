import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    port: process.env.DB_PORT,
    password: process.env.DB_PASS,
    database: process.env.DB_DATABASE
});

const getAllUserDetails = async()=>{
    const query = 'select * from user_details;';

    try{
        const dbResponse = await pool.query(query);
        return dbResponse.rows;

    } catch(err){
        console.error("Could not connect to DB", err); // store the error in the logs
        throw err;
    }
};


const addUser = async(email, name, age) =>{
    const query = 'insert into user_details(email, name, age) values($1, $2, $3);';

    try{
        const dbResponse = await pool.query(query, [email, name, age]);

    } catch(err){  
        if (err.code === '23505'){
            throw new Error("User already exists");

        } else{
            console.error(err);
            throw err;
        }
    }
};

const updateUser = async(newEmail, newName, newAge, oldEmail) => {
    const query = 'update user_details set email = $1, name = $2, age = $3 where email = $4;';

    try{
        const result = await pool.query(query, [newEmail, newName, newAge, oldEmail]);

        if (result.rowCount === 0){
            throw new Error('User does not exist');
        }

    } catch(err){

        if (err.code === '23505'){
            throw new Error("New Email already exists");

        } else if(err.message === 'User does not exist'){
            throw err;

        } else {
            console.error(err);
            throw err;
        }
    }
};


const deleteUser = async(email)=>{
    const query = 'delete from user_details where email=$1';
    
    try{
        const result = await pool.query(query, [email]);

        if (result.rowCount === 0){
            throw new Error('User does not exist')
        }

    } catch(err){
        
        if (err.message === 'User does not exist'){
            throw err;
            
        } else {
            console.error(err);
            throw(err);
        }
    }

};


export {getAllUserDetails, addUser, updateUser, deleteUser}