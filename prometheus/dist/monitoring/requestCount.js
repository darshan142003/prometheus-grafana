"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestCount = requestCount;
const prom_client_1 = __importDefault(require("prom-client"));
const requestCounter = new prom_client_1.default.Counter({
    name: "request_count",
    help: "Total request count",
    labelNames: ["method", "route"]
});
const activeUserGuage = new prom_client_1.default.Gauge({
    name: "active_users",
    help: "Total number of users whose req hasent resolved yet",
    labelNames: ['method', 'route']
});
const httpRequestDuration = new prom_client_1.default.Histogram({
    name: "http_request_duration_ms",
    help: "Duration of HTTP requests in ms",
    labelNames: ['method', 'route', 'code'],
    buckets: [0.1, 5, 15, 50, 100, 300, 1000, 3000, 5000]
});
//@ts-ignore
function requestCount(req, res, next) {
    const startTime = Date.now();
    requestCounter.inc({
        method: req.method,
        route: req.route ? req.route.path : req.path
    });
    activeUserGuage.inc({
        method: req.method,
        route: req.route ? req.route.path : req.path
    });
    res.on("finish", () => {
        const endTime = Date.now();
        activeUserGuage.dec({
            method: req.method,
            route: req.route ? req.route.path : req.path
        });
        httpRequestDuration.observe({
            method: req.method,
            route: req.route ? req.route.path : req.path,
            code: req.statusCode
        }, endTime - startTime);
    });
    next();
}
