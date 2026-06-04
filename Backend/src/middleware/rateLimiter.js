import ratelimit from "../config/upstash.js";

const rateLimiter = async (req, res, next) => {
try {
    const { success } = await ratelimit.limit(req.ip || req.socket.remoteAddress || "anonymous");
    if(!success){
        return res.status(429).json(
            { message: "Too many requests, try agian later!"}
        );

    }
    next();

} catch(error){
    console.log("Error in rate limiter middleware: ", error);
    return res.status(500).json({ message: "Internal Server Error"});
} 

} 
 
export default rateLimiter;