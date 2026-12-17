# Working on Picnic Pals

Start from the latest origin/develop. Read [project context](PROJECT_CONTEXT.md) and check open pull requests for overlapping changes. Use codex/<task> or grok/<task> for each change. Open pull requests against develop. Keep main for releases authorized by the owner. Avoid force pushes and preserve other contributors' work.

## Verify changes

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8000/. Use a temporary browser profile and fictional player. Test startup, player creation, Story, Free Play and the changed activity. Reload to check saved progress. Check touch and keyboard navigation where relevant.

## Hand off

Share the branch, commit SHA, tests run and outstanding risks. If another assistant needs work before merge, give it the exact branch and commit. If you lack write access, provide a patch against the verified base SHA. Never commit personal recordings or player data.
