<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Card level, streak and points are computed only by the `record_activity()` DB function (a trigger blocks client writes); levels never go down. Why: progress must be tamper-proof and never reset or skip.
- Profile data in the UI comes from the shared `useMyProfile` query; invalidate its key after any profile write. Why: keeps name/balance in sync on every card.
- Goal saved amounts are computed from linked savings decisions (`computeGoalProgress`), never stored. Why: edits/deletes stay correct and nothing is counted twice.
