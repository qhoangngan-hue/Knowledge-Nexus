import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import resourcesRouter from "./resources";
import usersRouter from "./users";
import coinsRouter from "./coins";
import leaderboardRouter from "./leaderboard";
import channelsRouter from "./channels";
import badgesRouter from "./badges";
import calendarRouter from "./calendar";
import mentorsRouter from "./mentors";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/resources", resourcesRouter);
router.use("/users", usersRouter);
router.use("/coins", coinsRouter);
router.use("/leaderboard", leaderboardRouter);
router.use("/channels", channelsRouter);
router.use("/badges", badgesRouter);
router.use("/calendar", calendarRouter);
router.use("/mentors", mentorsRouter);

export default router;
