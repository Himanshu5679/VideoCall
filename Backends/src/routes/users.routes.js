import { Router } from "express";
import { login, register,addToUserHistory, getUserHistory } from "../controllers/user.controller.js";


const router = Router();



router.route("/login").post(login)
router.route("/register").post(register)
router.route("/add_to_acitivity").post(addToUserHistory)
router.route("/get_all_acitivity").get(getUserHistory)//post

export default router;