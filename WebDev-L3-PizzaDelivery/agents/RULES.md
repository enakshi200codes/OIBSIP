# Development Rules: Crust & Co.

These rules are mandatory for every AI coding agent and contributor. If a rule conflicts with a request, say so before proceeding.

## Core rules
1. Read [CURRENT_STATE.md](../docs/CURRENT_STATE.md), [HANDOFF.md](../docs/HANDOFF.md), [DESIGN_TOKENS.md](../docs/DESIGN_TOKENS.md), [TECH_STACK.md](../docs/TECH_STACK.md) and this file before making changes.
2. Never change the established architecture without explaining the reason.
3. Never silently introduce new dependencies.
4. Follow the documented design system.
5. Keep frontend and backend responsibilities separate.
6. Use reusable components and modular backend architecture.
7. Never hardcode secrets, API keys, database credentials or payment credentials.
8. Keep environment variables in `.env`.
9. Maintain `.env.example` without real credentials.
10. Never commit `.env` or other sensitive files.
11. Validate and sanitize incoming data.
12. Implement authentication and authorization on the server.
13. Never trust frontend payment-success messages.
14. Verify Razorpay payments on the backend.
15. Prevent invalid or duplicate order processing.
16. Handle inventory updates safely and consistently.
17. Implement appropriate error handling.
18. Never fabricate API responses or pretend integrations work.
19. Test changes before declaring them complete.
20. Update CURRENT_STATE.md after every meaningful development milestone.
21. Update HANDOFF.md when architecture, progress or next steps change.
22. Keep documentation synchronized with actual implementation.
23. Do not overwrite working code without understanding its purpose.
24. Do not generate huge, unrelated changes when a smaller change is sufficient.

## Additional engineering practices
25. Calculate prices and totals on the server from stored data.
26. Store money as integers in the smallest currency unit.
27. Make payment callbacks and webhooks idempotent.
28. Use transactions or atomic conditional updates for stock; never allow negative stock.
29. Check resource ownership, not only that a user is logged in.
30. Allow only valid order status transitions.
31. Never log passwords, tokens, secrets or payment signatures.
32. Use Razorpay **test** keys only.
33. Use fake data in tests and seeds; no real customer data.
34. Commit lockfiles; review dependency advisories before adding or upgrading.
35. Ask before destructive actions: deleting data, rewriting Git history or dropping collections.
36. If a secret is exposed, stop, tell the owner and rotate it. Deleting the file is not enough.
37. State what was tested, how, and what remains untested.
38. Record new decisions in the decision register in TECH_STACK.md.

## Definition of done
- [ ] Behaviour matches the requirement, including failure cases.
- [ ] Tests and lint pass (once tooling exists).
- [ ] Authorization and validation are covered.
- [ ] Interface follows the tokens and works by keyboard and on mobile.
- [ ] Documentation is updated.
- [ ] No secrets in the changes.
