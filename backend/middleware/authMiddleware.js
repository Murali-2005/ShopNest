const jwt=require("jsonwebtoken");
const User=require("../models/User");

// const protect = async (req, res, next) => {
//     let token;
//     if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
//         try{
//             // token=req.headers.authorization.split(' ')[1];
//             // const decoded=jwt.verify(token, process.env.JWT_SECRET);
//             // req.user = await User.findById(decoded.id).select("-password");
//             // next();
//             console.error(error);

//         }
//         catch(error){
//             res.status(401).json({messsage: 'Not authorized, token failed'});
//         }
//     }
//     if(!token){
//         res.status(401).json({message: 'Not authorised, no token'});
//     }
// };

// module.exports = {protect};

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        try {
            token = req.headers.authorization.split(" ")[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.id).select("-password");

            return next();
        } catch (error) {
            console.log(error);
            return res.status(401).json({
                message: "Not authorized, token failed",
                error: error.message,
            });
        }
    }

    return res.status(401).json({
        message: "Not authorized, no token",
    });
};

module.exports = { protect };