"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const port = Number(process.env.PORT || 3080);
    await app.listen(port, "0.0.0.0");
    console.log(`[api] listening on ${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map