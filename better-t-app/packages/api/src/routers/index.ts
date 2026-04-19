import type { RouterClient } from "@orpc/server";

import { protectedProcedure, publicProcedure } from "../index";
import { categoriesRouter } from "./categories";
import { favoritesRouter } from "./favorites";
import { plantsRouter } from "./plants";
import { quizRouter } from "./quiz";
import { usersRouter } from "./users";

export const appRouter = {
  healthCheck: publicProcedure.handler(() => {
    return "OK";
  }),
  privateData: protectedProcedure.handler(({ context }) => {
    return {
      message: "This is private",
      user: context.session?.user,
    };
  }),
  plants: plantsRouter,
  categories: categoriesRouter,
  quiz: quizRouter,
  favorites: favoritesRouter,
  users: usersRouter,
};
export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
