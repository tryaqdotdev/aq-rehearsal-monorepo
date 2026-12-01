import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT || 3080);
  await app.listen(port, "0.0.0.0");
  console.log(`[api] listening on ${port}`);
}
bootstrap();
