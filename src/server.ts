import app from "./app";
import config from "./config/env";
import { initDatabase } from "./config/InitDB";

const main = async () =>{

  await initDatabase()
  
  app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`)
});
};
main();