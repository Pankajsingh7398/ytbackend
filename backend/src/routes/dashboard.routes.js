import { Router } from "express";
import {
    getChannelStats,
    getMonetizationOverview,
    getPopularCreators,
} from "../controllers/dashboard.controller.js";
import { verifyJWT, optionalVerifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/stats").get(verifyJWT, getChannelStats);
router.route("/monetization/overview").get(verifyJWT, getMonetizationOverview);
router.route("/creators/popular").get(optionalVerifyJWT, getPopularCreators);

export default router;
