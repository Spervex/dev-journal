import { prisma } from "../lib/prisma";
import { getDecryptedToken } from "../lib/passport";

export async function syncRepoCommits(repoId: string) {
  const { Octokit } = await import("octokit");
  
  const repo = await prisma.repo.findUniqueOrThrow({
    where: { id: repoId },
    include: { user: true },
  });

  const token = getDecryptedToken(repo.user);
  const octokit = new Octokit({ auth: token });
  const [owner, name] = repo.fullName.split("/");

  const { data: commits } = await octokit.rest.repos.listCommits({
    owner,
    repo: name,
    per_page: 50,
  });

  for (const c of commits) {
    await prisma.commit.upsert({
      where: { repoId_sha: { repoId, sha: c.sha } },
      update: {},
      create: {
        repoId,
        sha: c.sha,
        message: c.commit.message,
        authoredAt: new Date(c.commit.author?.date ?? Date.now()),
        url: c.html_url,
      },
    });
  }

  return commits.length;
}
