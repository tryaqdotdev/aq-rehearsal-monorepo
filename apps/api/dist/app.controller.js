"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const promise_1 = require("mysql2/promise");
let pool = null;
function db() {
    pool ??= (0, promise_1.createPool)({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || 3306),
        user: "rehearsal",
        password: "rehearsal",
        database: "rehearsal",
        connectionLimit: 4,
    });
    return pool;
}
/** The repository root: the first folder above this file holding docker-compose.yml. */
function repoRoot() {
    let dir = __dirname;
    while (dir !== (0, node_path_1.dirname)(dir)) {
        if ((0, node_fs_1.existsSync)((0, node_path_1.join)(dir, "docker-compose.yml")))
            return dir;
        dir = (0, node_path_1.dirname)(dir);
    }
    return process.cwd();
}
let AppController = class AppController {
    health() {
        return { ok: true, service: "api", port: Number(process.env.PORT || 3080) };
    }
    async notes() {
        const [rows] = await db().query("SELECT id, text, created_at FROM notes ORDER BY id");
        return { notes: rows };
    }
    async addNote(body) {
        const text = String(body?.text ?? "").slice(0, 500);
        const [res] = await db().query("INSERT INTO notes (text) VALUES (?)", [text]);
        return { id: res.insertId, text };
    }
    /** A third party's webhook: store the body as it came. */
    async inbound(body) {
        const [res] = await db().query("INSERT INTO webhooks (body) VALUES (?)", [JSON.stringify(body ?? {})]);
        return { stored: res.insertId };
    }
    async webhooks(token) {
        const [rows] = token
            ? await db().query("SELECT id, body, received_at FROM webhooks WHERE JSON_UNQUOTE(JSON_EXTRACT(body, '$.token')) = ? ORDER BY id", [token])
            : await db().query("SELECT id, body, received_at FROM webhooks ORDER BY id DESC LIMIT 50");
        return { webhooks: rows };
    }
    /** What aq:update-s3 brought down from the bucket. */
    s3() {
        const dir = (0, node_path_1.join)(repoRoot(), ".s3-sync");
        if (!(0, node_fs_1.existsSync)(dir))
            return { synced: [], catalog: null };
        const catalog = (0, node_fs_1.existsSync)((0, node_path_1.join)(dir, "catalog.json")) ? JSON.parse((0, node_fs_1.readFileSync)((0, node_path_1.join)(dir, "catalog.json"), "utf8")) : null;
        return { synced: (0, node_fs_1.readdirSync)(dir), catalog };
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)("health"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "health", null);
__decorate([
    (0, common_1.Get)("notes"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AppController.prototype, "notes", null);
__decorate([
    (0, common_1.Post)("notes"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "addNote", null);
__decorate([
    (0, common_1.Post)("webhooks/inbound"),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "inbound", null);
__decorate([
    (0, common_1.Get)("webhooks"),
    __param(0, (0, common_1.Query)("token")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "webhooks", null);
__decorate([
    (0, common_1.Get)("s3"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "s3", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)()
], AppController);
//# sourceMappingURL=app.controller.js.map