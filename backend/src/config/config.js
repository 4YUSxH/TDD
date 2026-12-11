import "dotenv/config";

const config = {
  mongo_uri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
};

export default config;
