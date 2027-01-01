# Steam usage

What Steam asks for a store page, read in its public documentation on 2026-12-24, for step 33 of the [roadmap](../roadmap.md). To read again when the step starts: these rules change. The sizes and the counts marked *to confirm* were read in a summary of the page, not word for word.

## Cost and time

- **100 USD for each game**, not refunded, but given back with the payment that follows 1,000 USD of adjusted gross revenue ([App fee](https://partner.steamgames.com/doc/gettingstarted/appfee)).
- **21 days at least** between the payment and the release of the game ([Onboarding](https://partner.steamgames.com/doc/gettingstarted/onboarding)).
- **A page *Coming soon* public for two weeks at least** before the release; it may be public long before. It asks for a review, sent 7 business days before the date wanted ([Coming soon](https://partner.steamgames.com/doc/store/coming_soon)); the review takes 1 to 5 days.
- The images, the trailer and the texts can be made before anything is paid.
- The papers are signed under the legal name, never an alias. The documentation read doesn't say whether that name is shown to the public, nor whether the names of the developer and of the publisher on the page are free to choose: to check before signing, since the owner signs Stepwise **Sylent**.

## What the page asks for

| Content | Rule |
|---|---|
| Images | Header capsule 920 × 430, small capsule 462 × 174, main capsule 1232 × 706, vertical capsule 748 × 896, required; background 1438 × 810, optional. No text on a capsule but the title of the game ([Assets](https://partner.steamgames.com/doc/store/assets)). |
| Images of the library | Capsule 600 × 900, header 920 × 430, hero 3840 × 1240, logo, icons 184 × 184 and 256 × 256. |
| Screenshots | 1920 × 1080 at least, in 16:9; 5 at least, the game alone, without a slogan (*to confirm*). |
| Trailer | Required: `.mp4` (H.264 and AAC preferred), up to 1920 × 1080, 30 or 60 images per second, 5,000 kbit/s or more; mostly the game being played, and less than 10 seconds to make an impression ([Trailers](https://partner.steamgames.com/doc/store/trailer)). |
| Short description | Plain text, a few hundred characters. |
| *About this game* | Text and images, each under 5 MB, 15 MB in all. No link to another website, nor its promotion, in the texts and the images: the links have fields of their own ([Description](https://partner.steamgames.com/doc/store/page/description)). |

## Generative AI

The [content survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) asks to describe what was made with generative AI and ships with the game: artwork, sound, narrative, localization. Gains in efficiency are not its focus, and it doesn't name the code. Stepwise is made with Claude, its drawings, its music, its texts and its translation included: the answer is written with the owner, and says so.

## A tool that makes the videos: Higgsfield

Read in its public pages on 2027-01-01, for the trailer of step 33; nothing is subscribed nor connected.

| Subject | What its pages say |
|---|---|
| Access | An MCP server, `https://mcp.higgsfield.ai/mcp`, signed in with an account and a paid subscription; in Claude Code each generation takes credits, none is free ([Connection](https://higgsfield.ai/creator-hub/help-center/integrations/how-do-i-connect-higgsfield-to-ai-agent)). |
| Price by the month | Starter 19 USD for 270 credits, Plus 59 USD for 1,200, Ultra from 129 USD for 3,000 ([Pricing](https://higgsfield.ai/pricing.md)). A video would take 35 to 40 credits with the best models, so 6 or 7 for Starter (*to confirm*: read in the articles of others). |
| Start of a video | From a picture given as its first image: the pictures of the storyboard of step 27k4 can be that picture (fifteen styles and a robot that runs into a wall, set aside since: `docs/mockups/interface/section-storyboard.js` at the commit 39111d37, off `main` since its pull request was squashed: `git fetch origin pull/187/head` brings it back). Whether the robot stays exact all along is to be tried. |
| Rights | The company claims no ownership of what is made and doesn't restrict its commercial use (§4.4), but licenses the service for "personal or internal business purposes" (§1.2): to clear up before paying ([Terms](https://higgsfield.ai/terms-of-use-agreement)). |
| Training | What is sent and what is made may train its models (§4.4), except for its enterprise customers; no setting to refuse was found. The drawings of the robot would be sent: the owner decides. |

On Steam, the survey names the content that ships with the game. The press reports that the pictures and the videos of the store page count too since January 2026 (*to confirm* in the form itself).
