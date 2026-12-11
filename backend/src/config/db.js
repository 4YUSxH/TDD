import mongoose from "mongoose";
import config from "./config.js";

const connectToDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongo_uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectToDB;