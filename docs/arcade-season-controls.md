# Arcade season history controls

Firebase Remote Config Boolean parameters, default true when absent. Publish changes in each Firebase project serving the relevant builds. Existing Firebase fetch and activation intervals apply. Reopen the popup or reload the page after activation.

| Key                             | Scope                                          |
| ------------------------------- | ---------------------------------------------- |
| arcade_season_history_enabled   | Master switch for history                      |
| arcade_season_web_enabled       | Calculator and embedded widget                 |
| arcade_season_extension_enabled | Extension season panel and link to web history |

Set the master switch to false to hide all history UI. The web switch also suppresses the popup link if both apps read the same values. To hide only the popup, disable the extension switch. Enabling all switches never forces history to appear with fewer than two eligible seasons. Hub owns eligibility, default season and scoring. These are presentation controls, not API access controls. No deadline or scoring changes are required.
