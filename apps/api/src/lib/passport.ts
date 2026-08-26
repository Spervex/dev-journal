import passport from "passport";
import { Strategy as GitHubStrategy } from "passport-github2";
import { config } from "./config";
import { prisma } from "./prisma";
import { encrypt, decrypt } from "./crypto";

passport.use(
  new GitHubStrategy(
    {
      clientID: config.githubClientId,
      clientSecret: config.githubClientSecret,
      callbackURL: config.githubCallbackUrl,
      scope: ["repo", "read:user"],
    },
    async (accessToken, _refreshToken, profile, done) => {
      try {
        const encrypted = encrypt(accessToken);
        const user = await prisma.user.upsert({
          where: { githubId: profile.id },
          update: {
            username: profile.username ?? "",
            avatarUrl: profile.photos?.[0]?.value,
            accessToken: encrypted,
          },
          create: {
            githubId: profile.id,
            username: profile.username ?? "",
            avatarUrl: profile.photos?.[0]?.value,
            accessToken: encrypted,
          },
        });
        done(null, user);
      } catch (err) {
        done(err as Error);
      }
    },
  ),
);

passport.serializeUser((user: any, done) => done(null, user.id));
passport.deserializeUser(async (id: string, done) => {
  const user = await prisma.user.findUnique({ where: { id } });
  done(null, user ?? false);
});

export { passport };
export function getDecryptedToken(user: { accessToken: string }): string {
  return decrypt(user.accessToken);
}
