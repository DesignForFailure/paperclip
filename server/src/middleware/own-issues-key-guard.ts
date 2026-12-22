import type { RequestHandler } from "express";

/**
 * The routes an own-issues key may reach: who it is, and an issue's own record, comments and documents, by id. Every
 * other route answers 403 before it runs, so a route that checks only company access (goals, projects, labels and the
 * rest) never sees such a key; within these, `authorizationService.decide` keeps it to its agent's own issues.
 *
 * "Every other route" means every route on the router the guard is mounted on, after it. Routes mounted before it
 * (the agent avatar router) or on the app itself (the llms.txt documents, the runtime connection intents, the auth,
 * email and chat webhook routes, and the MCP gateway protocol routes, which authenticate with gateway tokens, not agent
 * keys) are outside it; none of them returns company data to this key. Paths are matched
 * case-sensitively on `req.path`, so a variant that Express would route anyway (another case, a double slash) is refused.
 */
const ALLOWED: ReadonlyArray<readonly [string, RegExp]> = [
  ["GET", /^\/agents\/me\/?$/],
  ["GET", /^\/issues\/[^/]+\/?$/],
  ["PATCH", /^\/issues\/[^/]+\/?$/],
  ["GET", /^\/issues\/[^/]+\/comments\/?$/],
  ["POST", /^\/issues\/[^/]+\/comments\/?$/],
  ["GET", /^\/issues\/[^/]+\/documents(?:\/[^/]+)?\/?$/],
  ["PUT", /^\/issues\/[^/]+\/documents\/[^/]+\/?$/],
];

export function ownIssuesKeyGuard(): RequestHandler {
  return (req, res, next) => {
    if (req.actor?.type !== "agent" || req.actor.keyScope?.kind !== "own_issues") {
      next();
      return;
    }
    if (ALLOWED.some(([method, path]) => req.method === method && path.test(req.path))) {
      next();
      return;
    }
    res.status(403).json({ error: "An own-issues key reaches only its agent's own issues" });
  };
}
