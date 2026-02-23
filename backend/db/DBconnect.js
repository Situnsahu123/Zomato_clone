import mongoose  from "mongoose";

const connecDB = async ( ) =>{
    try{
        mongoose.connect(process.env.MONGO).then(()=>{console.log("connect SuccessFully")}).catch((err)=>{console.log(err)});
    }catch(err){
        console.log()
    }
}

export default connecDB