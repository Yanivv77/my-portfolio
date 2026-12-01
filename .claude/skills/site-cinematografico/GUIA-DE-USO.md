# Nine complementary skills for website creation

Instruction package in English for AI agents. Complements the existing skill `site-cinematografico`, which is not included in this ZIP. The nine new skills plus the existing one form a set of ten; this package does not retrieve old files from an offer.

## What to use

| Skill | Main delivery | Example request |
|---|---|---|
| site-briefing | Scope, audience, pages, and requirements | Use site-briefing to organize the website of my coffee shop. |
| site-direcao-de-arte | Visual direction, colors, fonts, and composition | Use site-direcao-de-arte to define a welcoming identity. |
| site-copy | Texts, titles, and calls to action | Use site-copy to write the page based on the approved briefing. |
| site-imagens | Image planning and production, according to available tools | Use site-imagens to create the visuals for the homepage. |
| site-videos-cinematograficos | Storyboard, prompts, and video preparation | Use site-videos-cinematograficos to plan a product shot. |
| site-animacoes | Movements and interaction with static alternative | Use site-animacoes to integrate the video with scrolling. |
| site-responsivo | Layout adjustments for different sizes | Use site-responsivo to fix navigation on mobile. |
| site-auditoria | Prioritized issues and documented checks | Use site-auditoria to review the site before publication. |
| site-publicacao | Preparation, authorized publication, and delivery | Use site-publicacao to prepare a preview of this project. |

## How to start

Extract the ZIP. Each folder contains its `SKILL.md` and the `references` folder; keep the files together. In Codex, place the individual folders in the user's skills directory, usually `~/.codex/skills`. If the directory has been customized, use the one configured in your environment. Start a new session if necessary to discover the skills. In another agent, follow the installation mechanism documented by it; this package has not been validated in all agents.

Open the project folder and mention the skill name in the request. Provide briefing, brand, materials, and constraints. Do not send passwords or API keys in the conversation.

The suggested sequence is briefing, art direction, texts, media, implementation with the existing skill, animations, responsiveness, audit, and publication. Use only the necessary steps; it is not mandatory to execute all in each change.

## Tools and limits

Skills are instructions: they do not include credits, hosting subscription, image/video generation tool, or automatic account access. When these resources are not available, the delivery will be the corresponding planning or preparation, with the informed limits. Publication and domain changes depend on the authorized scope.

## Verification of this package

Structure and metadata verified by the skills validator; local references checked and ZIP integrity confirmed. A manual pilot was conducted on a fictitious project: file checks via HTTP, contrast, synthetic media, and six animation logic tests passed. AI media generation, visual evaluation in the browser, and external deployment were not tested. This does not equate to end-to-end validation or guarantee of results.
