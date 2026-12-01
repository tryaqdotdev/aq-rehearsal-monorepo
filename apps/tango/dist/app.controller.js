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
/** The api service on the same machine (tango calls it, like a gateway calls its backend). */
const API = (process.env.API_URL || "http://127.0.0.1:3080").replace(/\/+$/, "");
async function api(method, path, body) {
    let res;
    try {
        res = await fetch(`${API}${path}`, {
            method,
            headers: body !== undefined ? { "content-type": "application/json" } : undefined,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal: AbortSignal.timeout(20_000),
        });
    }
    catch (e) {
        throw new common_1.HttpException({ error: "api_unreachable", message: `tango could not reach the api at ${API}: ${e.message}` }, 502);
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok)
        throw new common_1.HttpException(data, res.status);
    return data;
}
function service() {
    return process.env.AQ_SERVICE_NAME || "tango";
}
let AppController = class AppController {
    home() {
        return `<!doctype html><title>${service()}</title><h1>${service()} is up</h1><p>Rehearsal monorepo (AQ journey check).</p>`;
    }
    health() {
        return { ok: true, service: service(), port: Number(process.env.PORT || 3000) };
    }
    notes() {
        return api("GET", "/notes");
    }
    addNote(body) {
        return api("POST", "/notes", body ?? {});
    }
    inbound(body) {
        return api("POST", "/webhooks/inbound", body ?? {});
    }
    webhooks(token) {
        return api("GET", `/webhooks${token ? `?token=${encodeURIComponent(token)}` : ""}`);
    }
    s3() {
        return api("GET", "/s3");
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.Header)("content-type", "text/html; charset=utf-8"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "home", null);
__decorate([
    (0, common_1.Get)("health"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "health", null);
__decorate([
    (0, common_1.Get)("api/notes"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "notes", null);
__decorate([
    (0, common_1.Post)("api/notes"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AppController.prototype, "addNote", null);
__decorate([
    (0, common_1.Post)("api/webhooks/inbound"),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AppController.prototype, "inbound", null);
__decorate([
    (0, common_1.Get)("api/webhooks"),
    __param(0, (0, common_1.Query)("token")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AppController.prototype, "webhooks", null);
__decorate([
    (0, common_1.Get)("api/s3"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "s3", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)()
], AppController);
//# sourceMappingURL=app.controller.js.map