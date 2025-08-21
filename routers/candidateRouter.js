const express = require("express");
const router = express.Router();
const Candidate = require("./../models/candidat_schema");
const User = require('./../models/user_schema');
const { jwtMiddleware, generateJwtToken } = require("./../jwt");
 
 

router.get("/", (req, res) => {
  res.send("Candidate route working!");
});
 

// function for checking the role is admin or not only admin can add candidate 

const check = async(userId)=>{
 try {

    const user = await User.findById(userId)
//    console.log("user: ",user)
    if (user.role === 'Admin') return true
 } catch (error) {
    return false
 }


}

// //  route for addind candidate 
router.post("/",jwtMiddleware,async (req, res) => {
  try {
    const isAdmin = await check(req.user.id)

    console.log(isAdmin)
    
    if(!isAdmin) {
    return res.status(403).json({message:'you are not Admin'})
    }
    // if (!(await check(req.user.id))){
    //          return res.status(403).json({message:'you are not Admin'})

    // }
    const data = req.body;

    console.log(req.body)

    const newCandidate = new Candidate(data);

    // save the user in database
    const responce = await newCandidate.save();
    console.log("data of candidate saaved ");
    res.status(200).json(responce);
  } catch (error) {
        console.log("body req",req.body)

    console.log(error);
    res.status(500).json({ message: "internal server error " });
  }
});
 

// update candidate data 

router.put('/:id',jwtMiddleware ,async(req,res)=>{
    try {
          console.log("Decoded user from token:", req.user);

        const isAdmin = await check(req.user.id)
        
    if(!isAdmin) {
    return res.status(403).json({message:'you are not Admin'})
    }else{
        console.log('you are not admin you can vote ')
    }
        
    const candidateId = req.params.id; // extrated id from the url

    console.log(candidateId)
    
    const updateCandidateData = req.body;   // updated data from the user
    console.log(updateCandidateData)

    const responce  = await Candidate.findByIdAndUpdate(candidateId,updateCandidateData,{
        new:true,
        runValidators:true
    }) 

    if (!responce) return res.status(404).json({message:"candidate not found "})
console.log('candidate updated')
        res.status(200).json(responce)

    } catch (error) {
       console.log(error)
       res.status(500).json({message:'internal server error'}) 
    }
})
// delete candidate route

router.delete('/:id',jwtMiddleware,async(req,res)=>{
    try {
          const isAdmin = await check(req.user.id)

    if(!isAdmin) {
    return res.status(403).json({message:'you are not Admin'})
    }

    const candidateID = req.params.id;

        const candidate = await Candidate.findById(candidateID)
        
        if(!candidate){
            return res.status(400).json({message:'candidate not found '})
        }
        console.log("candidate should delete :", candidate)

        const candidateLessData =  {
            candidat : candidate.age,
            candidat: candidate.party
        }

    const responce = await Candidate.findByIdAndDelete(candidateID)

    console.log('candidate deleted successfully 1 ')
    res.status(200).json({ message : 'candidate deleted successfully',responce :candidateLessData})
    } catch (error) {
        console.log(error)
        res.status(500).json({message:'internal server error'}) 
    }
})

// lets start voting 

router.post('/vote/:id',jwtMiddleware,async (req,res)=>{
    try {
        
        
        const candidateId = req.params.id  // means id extrate form url 
        // console.log('candidate id :', candidateId)
        const userId = req.user.id;  // id comes from jwt token 
            // console.log('user Id :',userId)
       

        
        const candidatedata = await Candidate.findById(candidateId)

        // if candidate not find 
        if (!candidatedata){
            return  res.status(404).json({message:"candidate not found"})
        }

        const user = await User.findById(userId)

        // console.log("user find by id  : ", user)

        // user not found 
        if (!user){
            return  res.status(404).json({message:"user not found "})
        }else if (user.role === "Admin"){
            return res.status(403).json({message:"admin can't vote"})
        }else if (user.is_voted === true){
            return res.status(400).json({message:"you already vote "}) 
        
        }     
        // now push user id to candidate schema and update it
        console.log({user:userId}) 
        candidatedata.votes.push({user:userId})
        candidatedata.voteCount++
        
        await candidatedata.save()

        // update the user document 
        user.is_voted = true ;

         await user.save()
        
        


        res.status(200).json({message:'user voted successfully'})
        
    } catch (error) {
        console.log(error)
        res.status(500).json({message:'internal server error'}) 
    }
})


// vote count 

router.get('/vote/count',async(req,res)=>{
    try {
        const candidateData = await Candidate.find().sort({voteCount:'desc'})

        const record = candidateData.map((data)=>{
            return {
                party:data.party,
                count : data.voteCount
            }
        })
        // console.log(recore)
        res.status(200).json({record:record,message:'vote record'})

     
    } catch (error) {
        console.log(error)
        res.status(500).json({message:'internal server error'}) 
    }
})
module.exports = router;
