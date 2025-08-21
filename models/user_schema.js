const mongoose = require("mongoose");
 

 const bcrypt = require('bcrypt');
 

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  email: {
    type: String,
  },
  mobile: {
    type: String,
  },
  address: {
    type: String,
    required: true,
  },
  adharCard: {
    type: String,
    required: true,
    unqiue: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["Admin", "voter"],
    required: true,
    default: "voter",
  },
  is_voted: {
    type: Boolean,
    default: false,
  },
});
//bcrypt 

userSchema.pre("save",async function (next){
    const user = this; //find default this schema
// hash password only store when password is modify of new
    if (!user.isModified('password')) return next();

    try {
         
// salt generate
        const salt = await bcrypt.genSalt(5);

        // hash password generate noww
        const hashPassword = await bcrypt.hash(user.password,salt);

        // store hash password in user password 

    user.password = hashPassword;
    next()
    } catch (error) {
        next(error)
    }

    
})

// compare password make 

// userSchema.methods.comparePassword = async function (password) {
//     try {
//       console.log('current password ' ,password)
//         const isMatch = await bcrypt.compare(password,this.password)

//         return isMatch
//     } catch (error) {
//       console.log('password is not match')
//         throw(error)
//     }
// }

userSchema.methods.comparePassword = async function (enteredPassword) {
  if (!enteredPassword || !this.password) {
    throw new Error("Password data missing");
  }
  return await bcrypt.compare(enteredPassword, this.password);
};
const User = mongoose.model("user", userSchema);

module.exports = User;