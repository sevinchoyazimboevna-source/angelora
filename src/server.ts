import dotenv from "dotenv";
dotenv.config(
  {
    path: process.env.NODE_ENV === "production" ? ".env.production" : ".env",
  }
);


//tcp1
import mongoose from "mongoose";
import server from "./app";
mongoose.set("strictQuery", true); // warningni o'chirish
mongoose
  .connect(process.env.MONGO_URL as string, {})
  .then((data) => {
    console.log("Succesfully");
    const PORT = process.env.PORT ?? 3007;

    server.listen(PORT, function () {
      console.info(`The server is running succesfully on port: ${PORT}`);
      console.log(`Admin Project on http://localhost:${3007}/admin \n`);
    });
  })
  .catch((err) => {
    console.log("ERROR on Mongodb connection", err);
  });
