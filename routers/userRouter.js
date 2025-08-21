const express = require("express");
const router = express.Router();
const User = require("./../models/user_schema");

const { jwtMiddleware, generateJwtToken } = require("./../jwt");

// Example route
router.get("/", (req, res) => {
  res.send("User route working!");
});

// check admin exist or not
// const checkAdminOnlyOne = async (userid) => {
//   const user = await User.findById(userid);

//   if (user.role === "Admin")
//     return res.status(401).json({ message: "Admin already present" });
// };

// router for user signup

router.post("/signup", async (req, res) => {
  try {
    const data = req.body;
    console.log(data.id)

    

 
    //  If user wants to register as Admin
    if (data.role === "Admin") {
      const adminExists = await User.findOne({ role: "Admin" });
      if (adminExists === true)
        return res.status(400).json({ message: "Admin already present" });
    }

    const newUser = new User(data);

    const responce = await newUser.save();
    console.log("data saved");
    const playload = {
      id: responce.id,
    };

    const token = generateJwtToken(playload);
    console.log(token);
    res.status(200).json({ responce: responce, token: token });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "internal server error " });
  }
});

// login route

router.post("/login", async (req, res) => {
  try {
    const { adharCard, password } = req.body;

    // find the user by adhar card
    const user = await User.findOne({ adharCard });

    if (!user){
        console.log("check adhar");
      return res.status(401).json({ message: "check adhar" });
    }
    // if user not find or password is wrong
    const ismatch = await user.comparePassword(password);
    if (!ismatch) {
      console.log("password word is wrong");
      return res.status(401).json({ message: "password is wrong " });
    }

    const playload = {
      id: user.id,
    };

    const token = generateJwtToken(playload);

    res.status(200).json({adharCard:adharCard, token: token });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// profile route

router.get("/profile", jwtMiddleware, async (req, res) => {
  try {
    const userdata = req.user;
    console.log("userdata :",userdata)
    const userid = userdata.id;
    const user = await User.findById(userid); 
    if (!user){
          res.status(401).json({message:'user not found'});
    }else{

      res.status(200).json({user:user});  
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// route for password changed

router.put("/profile/password", jwtMiddleware, async (req, res) => {
  try {
    const userid = req.user.id; // extract the id form token
    // console.log('user id :',userid)
// console.log(req.body)
    const { currentPassword, newPassword } = req.body; //extract the curront password from token

    console.log(currentPassword,newPassword)
    

    // find user by id

    const user = await User.findById(userid);
    if (!user) return res.status(404).json({ message: "User not found" });
 
    // if password is not match return error
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: "your current password is wrong" });
    } 
    // Update the user password
    user.password = newPassword;
    

    await user.save();
    console.log("password updated");
    res.status(200).json({ message:  "update password successfully"});
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

 

module.exports = router;
