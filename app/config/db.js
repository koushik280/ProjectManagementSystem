const mongoose=require("mongoose")

const dbConnection=async()=>{
    const dbCon=await mongoose.connect(process.env.MONGODB_URI)
    if(dbCon){
        console.log('Database Connected');
        
    }else{
        console.log("Connection Error")
    }

}

module.exports=dbConnection