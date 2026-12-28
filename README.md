# Task board

A small task board with a Node HTTP API. Add tasks and toggle their status
from the browser. Tasks are held in memory and reset when the process restarts.

Run `npm start` and open http://localhost:3000. Run `npm run lint`,
`npm test`, and `npm run build` to reproduce the CI checks.

The GitHub Actions pipeline checks pull requests and pushes to main.
After successful checks on main, it triggers Render using the
`RENDER_DEPLOY_HOOK` repository secret.

Deployed service: https://full-stack-open-task-pipeline.onrender.com

Health endpoint: https://full-stack-open-task-pipeline.onrender.com/health
