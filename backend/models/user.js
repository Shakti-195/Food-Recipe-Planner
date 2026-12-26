const mongoose=require("mongoose")

const userSchema=mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    password:{
        type:String,
        required:true,
    },
     favourites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Recipes",
      },
    ],
},{timestamps:true})

module.exports=mongoose.model("User",userSchema)