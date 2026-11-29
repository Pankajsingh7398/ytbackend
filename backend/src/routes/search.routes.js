import { Router } from "express";
import {
    getSearchSuggestions,
    getSearchHistory,
    saveSearchQuery,
    clearSearchHistory,
} from "../controllers/search.controller.js";
import { optionalVerifyJWT, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/suggestions").get(getSearchSuggestions);
router.route("/history").get(optionalVerifyJWT, getSearchHistory);
router.route("/history").post(optionalVerifyJWT, saveSearchQuery);
router.route("/history").delete(verifyJWT, clearSearchHistory);

export default router;
